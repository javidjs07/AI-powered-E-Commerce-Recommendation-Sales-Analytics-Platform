from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import text
from typing import List
from app.core.database import get_db
from app.models.models import Product, Order, OrderItem, User
from app.schemas.schemas import ProductOut
from app.api.deps import get_current_user
import numpy as np

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


def _cosine_sim(a: np.ndarray, b: np.ndarray) -> float:
    na, nb = np.linalg.norm(a), np.linalg.norm(b)
    if na == 0 or nb == 0:
        return 0.0
    return float(np.dot(a, b) / (na * nb))


def _load_products(db: Session) -> List[Product]:
    products = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.stock > 0)
        .all()
    )
    for p in products:
        if p.rating_avg is None:
            p.rating_avg = 0.0
    return products


def content_based(product_id: int, all_products: List[Product], top_n: int = 6) -> List[Product]:
    if not all_products:
        return []
    categories = list({p.category_id for p in all_products})
    n_cats = max(len(categories), 1)

    def fvec(p: Product) -> np.ndarray:
        idx = categories.index(p.category_id) if p.category_id in categories else 0
        oh = np.zeros(n_cats)
        oh[idx] = 1.0
        price_norm = min((p.price or 0) / 100000.0, 1.0)
        rating_norm = (p.rating_avg or 0.0) / 5.0
        return np.concatenate([oh, [price_norm, rating_norm]])

    target = next((p for p in all_products if p.id == product_id), None)
    if not target:
        return []

    tv = fvec(target)
    scored = [(_cosine_sim(tv, fvec(p)), p) for p in all_products if p.id != product_id]
    scored.sort(key=lambda x: x[0], reverse=True)
    return [p for _, p in scored[:top_n]]


def collaborative(user_id: int, all_products: List[Product], db: Session, top_n: int = 8) -> List[Product]:
    all_orders = db.query(Order).all()
    if not all_orders:
        return []

    user_products: dict = {}
    for order in all_orders:
        items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        uid = order.user_id
        if uid not in user_products:
            user_products[uid] = set()
        for item in items:
            user_products[uid].add(item.product_id)

    if user_id not in user_products or not user_products[user_id]:
        return []

    all_pids = [p.id for p in all_products]
    user_vec = np.array([1.0 if pid in user_products[user_id] else 0.0 for pid in all_pids])

    similarities = []
    for uid, pids in user_products.items():
        if uid == user_id:
            continue
        other_vec = np.array([1.0 if pid in pids else 0.0 for pid in all_pids])
        sim = _cosine_sim(user_vec, other_vec)
        if sim > 0:
            similarities.append((sim, uid))

    similarities.sort(reverse=True)
    top_users = [uid for _, uid in similarities[:5]]

    candidate_ids: dict = {}
    for uid in top_users:
        for pid in user_products.get(uid, set()):
            if pid not in user_products[user_id]:
                candidate_ids[pid] = candidate_ids.get(pid, 0) + 1

    sorted_pids = sorted(candidate_ids, key=lambda x: candidate_ids[x], reverse=True)[:top_n]
    return [p for p in all_products if p.id in sorted_pids]


@router.get("/product/{product_id}", response_model=List[ProductOut])
def recommend_for_product(
    product_id: int,
    limit: int = Query(default=6, le=12),
    db: Session = Depends(get_db),
):
    all_products = _load_products(db)
    return content_based(product_id, all_products, top_n=limit)


@router.get("/user", response_model=List[ProductOut])
def recommend_for_user(
    limit: int = Query(default=8, le=12),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    all_products = _load_products(db)
    recs = collaborative(current_user.id, all_products, db, top_n=limit)
    if not recs:
        recs = sorted(all_products, key=lambda p: p.rating_avg, reverse=True)[:limit]
    return recs


@router.get("/trending", response_model=List[ProductOut])
def trending_products(
    limit: int = Query(default=8, le=12),
    db: Session = Depends(get_db),
):
    # Use raw SQL subquery to avoid the GROUP BY + joinedload conflict.
    # Step 1: get ordered product IDs by sales volume via raw SQL.
    sql = text("""
        SELECT p.id
        FROM products p
        LEFT JOIN order_items oi ON oi.product_id = p.id
        WHERE p.stock > 0
        GROUP BY p.id
        ORDER BY COALESCE(SUM(oi.quantity), 0) DESC
        LIMIT :limit
    """)
    rows = db.execute(sql, {"limit": limit}).fetchall()
    ordered_ids = [row[0] for row in rows]

    if not ordered_ids:
        # Fallback: just return featured products
        products = (
            db.query(Product)
            .options(joinedload(Product.category))
            .filter(Product.stock > 0)
            .limit(limit)
            .all()
        )
        for p in products:
            if p.rating_avg is None:
                p.rating_avg = 0.0
        return products

    # Step 2: load full Product objects with category (no GROUP BY conflict).
    products_map = {
        p.id: p
        for p in db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.id.in_(ordered_ids))
        .all()
    }

    # Step 3: return in the original sales-rank order.
    result = []
    for pid in ordered_ids:
        p = products_map.get(pid)
        if p:
            if p.rating_avg is None:
                p.rating_avg = 0.0
            result.append(p)
    return result
