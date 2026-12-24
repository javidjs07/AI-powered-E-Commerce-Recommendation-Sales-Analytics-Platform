# 🛍️ AI Shop — AI-Powered E-Commerce Platform

**Project page:** https://javidjs07.github.io/AI-powered-E-Commerce-Recommendation-Sales-Analytics-Platform/

**Keywords:** ecommerce, recommendation system, collaborative filtering, content based filtering, fastapi, react, postgresql, docker, jwt, full stack


A fully working end-to-end e-commerce platform with AI-powered product recommendations.

## 🚀 Quick Start (2 commands)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed AND running (whale icon in taskbar must be solid)

### Run it
```bash
cd shop
docker compose up --build
```

First run takes **4–6 minutes** (downloads images). Wait for:
```
shop_backend   | INFO:     Uvicorn running on http://0.0.0.0:8000
shop_frontend  | Compiled successfully!
```

### Open in browser
| URL | What |
|-----|------|
| http://localhost:3000 | The shop |
| http://localhost:8000/docs | API explorer (Swagger) |

### Demo accounts (auto-seeded on first run)
| Role | Email | Password |
|------|-------|----------|
| 👑 Admin | admin@shop.com | admin123 |
| 👤 Customer | user1@shop.com | pass123 |

---

## ✨ Features

- Browse 20 products across 5 categories
- Search and filter by category, price, featured
- Product detail pages with images, ratings, reviews
- AI-powered recommendations (trending, content-based, collaborative)
- Shopping cart with quantity controls
- Checkout and order history
- JWT authentication (login / register)
- Admin panel to add products

## 🤖 How AI Recommendations Work

| Type | Algorithm |
|------|-----------|
| Trending | SQL aggregation — most-ordered products |
| Similar Products | Content-based — cosine similarity on category + price + rating vectors |
| For You | Collaborative filtering — finds users with similar purchase history |

## 🏗️ Stack

| Layer | Tech |
|-------|------|
| Backend | Python 3.12, FastAPI, SQLAlchemy, PostgreSQL |
| Frontend | React 18, React Router, Axios |
| ML | NumPy (cosine similarity), raw SQL aggregation |
| DevOps | Docker Compose |

## 🛑 Stop the project
```bash
docker compose down
```

## 🔄 Full reset (wipes database)
```bash
docker compose down -v
docker compose up --build
```
