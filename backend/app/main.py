from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.api import auth, products, cart, orders, recommendations
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Shop API",
    version="1.0.0",
    description="AI-powered e-commerce platform with product recommendations",
)

# Allow all origins — covers both direct access and proxy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(recommendations.router)


@app.on_event("startup")
def startup_event():
    from app.core.database import SessionLocal
    from app.models.models import User
    db = SessionLocal()
    try:
        count = db.query(User).count()
        if count == 0:
            logger.info("Empty database — running seed...")
            from app.seed import seed
            seed()
        else:
            logger.info(f"Database ready — {count} users found.")
    except Exception as e:
        logger.error(f"Startup error: {e}", exc_info=True)
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "AI Shop API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
