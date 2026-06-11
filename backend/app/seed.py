"""
Seeds the database with demo categories, products, users, orders, and reviews.
Called automatically on first startup. Safe to run multiple times.
"""
import random
import logging

logger = logging.getLogger(__name__)

PRODUCTS = [
    # Electronics
    {"name": "iPhone 15 Pro", "price": 89999, "orig": 99999, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400",
     "desc": "Apple iPhone 15 Pro with A17 chip, titanium design, and 48MP camera system.", "rating": 4.8, "stock": 50},
    {"name": "Samsung Galaxy S24", "price": 74999, "orig": 84999, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400",
     "desc": "Samsung flagship with Galaxy AI, Snapdragon 8 Gen 3, and 200MP camera.", "rating": 4.7, "stock": 40},
    {"name": "Sony WH-1000XM5", "price": 24999, "orig": 29999, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
     "desc": "Industry-leading noise cancellation headphones with 30-hour battery life.", "rating": 4.9, "stock": 80},
    {"name": "MacBook Air M3", "price": 114900, "orig": 119900, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
     "desc": "Supercharged by M3 chip with 18-hour battery life and fanless design.", "rating": 4.9, "stock": 25},
    {"name": "iPad Pro 12.9 inch", "price": 89900, "orig": 99900, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400",
     "desc": "M2 chip, Liquid Retina XDR display with Apple Pencil support.", "rating": 4.8, "stock": 30},
    {"name": "OnePlus 12", "price": 64999, "orig": 69999, "cat": "Electronics",
     "img": "https://images.unsplash.com/photo-1592899677977-9c10e588f3d9?w=400",
     "desc": "100W SUPERVOOC charging, Hasselblad camera, Snapdragon 8 Gen 3 processor.", "rating": 4.6, "stock": 60},
    # Clothing
    {"name": "Nike Air Max 270", "price": 8495, "orig": 12995, "cat": "Clothing",
     "img": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
     "desc": "Lifestyle shoe with the biggest Air unit yet for all-day cushioned comfort.", "rating": 4.7, "stock": 120},
    {"name": "Levi's 501 Original Jeans", "price": 2999, "orig": 4999, "cat": "Clothing",
     "img": "https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=400",
     "desc": "The original jean since 1873. Straight leg with button fly.", "rating": 4.5, "stock": 200},
    {"name": "Adidas Ultraboost 23", "price": 9999, "orig": 14999, "cat": "Clothing",
     "img": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400",
     "desc": "Responsive Boost midsole with Primeknit upper for ultimate running comfort.", "rating": 4.6, "stock": 90},
    {"name": "Polo Ralph Lauren Classic Shirt", "price": 3499, "orig": 5499, "cat": "Clothing",
     "img": "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400",
     "desc": "Classic fit mesh polo shirt available in multiple premium colours.", "rating": 4.4, "stock": 150},
    # Home & Kitchen
    {"name": "Instant Pot Duo 7-in-1", "price": 6999, "orig": 9999, "cat": "Home & Kitchen",
     "img": "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400",
     "desc": "7-in-1 electric pressure cooker: pressure cooker, slow cooker, rice cooker, steamer, and more.", "rating": 4.8, "stock": 70},
    {"name": "Dyson V15 Detect Vacuum", "price": 49900, "orig": 54900, "cat": "Home & Kitchen",
     "img": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
     "desc": "Laser detects hidden dust. Intelligently optimises suction and runtime automatically.", "rating": 4.7, "stock": 35},
    {"name": "Philips Air Fryer XXL", "price": 8999, "orig": 12999, "cat": "Home & Kitchen",
     "img": "https://images.unsplash.com/photo-1648483289745-9b57bb7d9577?w=400",
     "desc": "7.3L capacity with digital touch panel, 13 preset programs, and rapid air technology.", "rating": 4.6, "stock": 55},
    {"name": "Nespresso Vertuo Pop", "price": 12999, "orig": 15999, "cat": "Home & Kitchen",
     "img": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400",
     "desc": "One-touch brewing with centrifusion technology across 5 cup sizes.", "rating": 4.5, "stock": 45},
    # Books
    {"name": "Atomic Habits", "price": 399, "orig": 699, "cat": "Books",
     "img": "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400",
     "desc": "James Clear's definitive guide to building good habits and breaking bad ones.", "rating": 4.9, "stock": 300},
    {"name": "The Psychology of Money", "price": 349, "orig": 599, "cat": "Books",
     "img": "https://images.unsplash.com/photo-1554244933-d876deb6b2ff?w=400",
     "desc": "Morgan Housel's timeless lessons on wealth, greed, and happiness.", "rating": 4.8, "stock": 250},
    {"name": "Zero to One", "price": 299, "orig": 499, "cat": "Books",
     "img": "https://images.unsplash.com/photo-1589998059171-988d887df646?w=400",
     "desc": "Peter Thiel's notes on startups and how to build the future.", "rating": 4.7, "stock": 180},
    # Sports
    {"name": "Yonex Astrox 88D Pro Racket", "price": 2999, "orig": 4500, "cat": "Sports",
     "img": "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400",
     "desc": "High repulsion graphite shaft for aggressive badminton play.", "rating": 4.7, "stock": 60},
    {"name": "Decathlon Gym Gloves", "price": 499, "orig": 799, "cat": "Sports",
     "img": "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400",
     "desc": "Full palm protection with anti-slip grip and breathable mesh back panel.", "rating": 4.4, "stock": 200},
    {"name": "Fitbit Charge 6 Tracker", "price": 12999, "orig": 15999, "cat": "Sports",
     "img": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400",
     "desc": "Built-in GPS, continuous heart rate, sleep tracking, 7-day battery life.", "rating": 4.6, "stock": 80},
]

COMMENTS = [
    "Great product, highly recommend!",
    "Good quality for the price.",
    "Exactly as described, fast delivery.",
    "Very happy with this purchase.",
    "Solid product, will buy again.",
    "Exceeded my expectations!",
    "Perfect gift, arrived quickly.",
    "Works exactly as advertised.",
]


def seed():
    from app.core.database import SessionLocal
    from app.models.models import User, Category, Product, Order, OrderItem, Review, UserRole
    from app.core.security import get_password_hash

    db = SessionLocal()
    try:
        # Guard — do not re-seed
        if db.query(User).count() > 0:
            logger.info("Database already has data — skipping seed.")
            return

        logger.info("Seeding database with demo data...")

        # ── Admin user ────────────────────────────────────────
        admin = User(
            email="admin@shop.com",
            full_name="Admin User",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.admin,
        )
        db.add(admin)
        db.flush()

        # ── Regular users ──────────────────────────────────────
        users = []
        for i in range(1, 11):
            u = User(
                email=f"user{i}@shop.com",
                full_name=f"Customer {i}",
                hashed_password=get_password_hash("pass123"),
                role=UserRole.customer,
            )
            db.add(u)
            users.append(u)
        db.flush()

        # ── Categories ─────────────────────────────────────────
        cat_names = ["Electronics", "Clothing", "Home & Kitchen", "Books", "Sports"]
        categories = {}
        for name in cat_names:
            slug = name.lower().replace(" & ", "-").replace(" ", "-")
            cat = Category(name=name, slug=slug, description=f"All {name} products")
            db.add(cat)
            db.flush()
            categories[name] = cat

        # ── Products ───────────────────────────────────────────
        products = []
        for p in PRODUCTS:
            prod = Product(
                name=p["name"],
                description=p["desc"],
                price=float(p["price"]),
                original_price=float(p["orig"]),
                stock=p["stock"],
                image_url=p["img"],
                rating_avg=float(p["rating"]),
                rating_count=random.randint(50, 500),
                is_featured=p["rating"] >= 4.8,
                category_id=categories[p["cat"]].id,
            )
            db.add(prod)
            products.append(prod)
        db.flush()

        # ── Orders ─────────────────────────────────────────────
        for user in users:
            for _ in range(random.randint(2, 4)):
                picked = random.sample(products, random.randint(1, 3))
                order_items = []
                total = 0.0
                for prod in picked:
                    qty = random.randint(1, 2)
                    total += prod.price * qty
                    order_items.append(
                        OrderItem(product_id=prod.id, quantity=qty, unit_price=prod.price)
                    )
                order = Order(
                    user_id=user.id,
                    total_amount=round(total, 2),
                    shipping_address="123 Main Street, Chennai, TN 600001",
                    items=order_items,
                )
                db.add(order)

            # ── Reviews ────────────────────────────────────────
            for prod in random.sample(products, random.randint(3, 6)):
                review = Review(
                    user_id=user.id,
                    product_id=prod.id,
                    rating=random.randint(3, 5),
                    comment=random.choice(COMMENTS),
                )
                db.add(review)

        db.commit()
        logger.info("✅ Database seeded successfully!")
        logger.info("   Admin: admin@shop.com / admin123")
        logger.info("   Users: user1@shop.com … user10@shop.com / pass123")

    except Exception as e:
        db.rollback()
        logger.error(f"❌ Seed failed: {e}", exc_info=True)
        raise
    finally:
        db.close()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    seed()
