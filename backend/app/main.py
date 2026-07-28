from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import (
    product_item,
    lov,
    user_role,
    user_master,
    system_setting,
    auth,
    party,
    ledger_group,
    ledger,
    voucher_sequence,
    voucher_header,
)

app = FastAPI(
    title="Masters Module API",
    description="API for Product/Item, Party, and LOV masters",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(product_item.router)
app.include_router(lov.router)
app.include_router(user_role.router)
app.include_router(user_role.features_router)
app.include_router(user_role.modules_router)
app.include_router(user_master.router)
app.include_router(system_setting.router)
app.include_router(auth.router)
app.include_router(party.router)
app.include_router(ledger_group.router)
app.include_router(ledger.router)
app.include_router(voucher_sequence.router)
app.include_router(voucher_header.router)


@app.get("/")
def root():
    return {"message": "Masters Module API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
