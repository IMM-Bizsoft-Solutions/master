# PostgreSQL Database - Complete Setup & Connection Guide

## Database Connection Details

| Setting   | Value              |
|-----------|--------------------|
| Host      | `localhost`        |
| Port      | `5432`             |
| Database  | `accounting_erp`   |
| User      | `postgres`         |
| Password  | `Kumar123@#`       |

### Connection String (URL-encoded)

```
postgresql://postgres:Kumar123%40%23@localhost:5432/accounting_erp
```

> **Note:** Special characters in the password must be URL-encoded:
> - `@` → `%40`
> - `#` → `%23`

---

## 1. Prerequisites

### Install PostgreSQL (macOS)

```bash
# Install via Homebrew
brew install postgresql@16

# Start the service
brew services start postgresql@16

# Verify it's running
psql -U postgres -c "SELECT version();"
```

### Create the Database (if it doesn't exist)

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql, run:
CREATE DATABASE accounting_erp;

# Verify
\l

# Exit
\q
```

---

## 2. Direct CLI Access

```bash
# Connect to the database
psql -h localhost -p 5432 -U postgres -d accounting_erp

# Useful psql commands:
# \dt          — List all tables
# \d tablename — Describe a table
# \l           — List all databases
# \q           — Quit
```

---

## 3. Python Projects

### Option A: FastAPI + SQLAlchemy (same as this project)

#### Install dependencies

```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary python-dotenv pydantic-settings
```

#### `.env` file

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=accounting_erp
DATABASE_USER=postgres
DATABASE_PASSWORD=Kumar123@#
```

#### `config.py`

```python
from pydantic_settings import BaseSettings
from pydantic import Field
from typing import Optional
import urllib.parse


class Settings(BaseSettings):
    DATABASE_HOST: str = "localhost"
    DATABASE_PORT: int = 5432
    DATABASE_NAME: str = "accounting_erp"
    DATABASE_USER: str = "postgres"
    DATABASE_PASSWORD: str = "Kumar123@#"

    database_url_direct: Optional[str] = Field(default=None, alias="DATABASE_URL")

    @property
    def DATABASE_URL(self) -> str:
        if self.database_url_direct:
            return self.database_url_direct
        encoded_password = urllib.parse.quote_plus(self.DATABASE_PASSWORD)
        return f"postgresql://{self.DATABASE_USER}:{encoded_password}@{self.DATABASE_HOST}:{self.DATABASE_PORT}/{self.DATABASE_NAME}"

    model_config = {"env_file": ".env", "case_sensitive": True, "extra": "ignore"}


settings = Settings()
```

#### `database.py`

```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# Dependency for FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

#### Usage in a FastAPI route

```python
from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from database import get_db

app = FastAPI()


@app.get("/test-db")
def test_connection(db: Session = Depends(get_db)):
    result = db.execute("SELECT 1").scalar()
    return {"status": "connected", "result": result}
```

---

### Option B: Flask + SQLAlchemy

#### Install dependencies

```bash
pip install flask flask-sqlalchemy psycopg2-binary python-dotenv
```

#### `app.py`

```python
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
import os
import urllib.parse

load_dotenv()

app = Flask(__name__)

password = urllib.parse.quote_plus(os.getenv("DATABASE_PASSWORD", "Kumar123@#"))
app.config["SQLALCHEMY_DATABASE_URI"] = (
    f"postgresql://{os.getenv('DATABASE_USER', 'postgres')}:{password}"
    f"@{os.getenv('DATABASE_HOST', 'localhost')}:{os.getenv('DATABASE_PORT', '5432')}"
    f"/{os.getenv('DATABASE_NAME', 'accounting_erp')}"
)

db = SQLAlchemy(app)


@app.route("/test-db")
def test_connection():
    result = db.session.execute(db.text("SELECT 1")).scalar()
    return {"status": "connected", "result": result}


if __name__ == "__main__":
    app.run(debug=True, port=5000)
```

---

### Option C: Django

#### Install dependencies

```bash
pip install django psycopg2-binary python-dotenv
```

#### `settings.py` (add to DATABASES)

```python
import os
from dotenv import load_dotenv

load_dotenv()

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("DATABASE_NAME", "accounting_erp"),
        "USER": os.getenv("DATABASE_USER", "postgres"),
        "PASSWORD": os.getenv("DATABASE_PASSWORD", "Kumar123@#"),
        "HOST": os.getenv("DATABASE_HOST", "localhost"),
        "PORT": os.getenv("DATABASE_PORT", "5432"),
    }
}
```

---

### Option D: Plain Python (psycopg2)

```python
import psycopg2

conn = psycopg2.connect(
    host="localhost",
    port=5432,
    dbname="accounting_erp",
    user="postgres",
    password="Kumar123@#",
)

cursor = conn.cursor()
cursor.execute("SELECT * FROM lov_master LIMIT 5;")
rows = cursor.fetchall()

for row in rows:
    print(row)

cursor.close()
conn.close()
```

---

## 4. Node.js Projects

### Option A: Prisma (Next.js / NestJS)

#### Install

```bash
npm install prisma @prisma/client
npx prisma init
```

#### `.env`

```env
DATABASE_URL="postgresql://postgres:Kumar123%40%23@localhost:5432/accounting_erp"
```

#### `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

#### Pull existing tables & generate client

```bash
npx prisma db pull      # Introspects existing DB and generates schema
npx prisma generate     # Generates the Prisma Client
```

#### Usage

```typescript
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const items = await prisma.lov_master.findMany({ take: 5 });
  console.log(items);
}

main();
```

---

### Option B: TypeORM

#### Install

```bash
npm install typeorm pg reflect-metadata dotenv
```

#### `data-source.ts`

```typescript
import { DataSource } from "typeorm";
import "dotenv/config";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DATABASE_HOST || "localhost",
  port: parseInt(process.env.DATABASE_PORT || "5432"),
  username: process.env.DATABASE_USER || "postgres",
  password: process.env.DATABASE_PASSWORD || "Kumar123@#",
  database: process.env.DATABASE_NAME || "accounting_erp",
  synchronize: false, // Don't auto-create tables since DB already exists
  logging: true,
  entities: ["src/entity/**/*.ts"],
});
```

---

### Option C: Sequelize

#### Install

```bash
npm install sequelize pg pg-hstore dotenv
```

#### `database.js`

```javascript
const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DATABASE_NAME || "accounting_erp",
  process.env.DATABASE_USER || "postgres",
  process.env.DATABASE_PASSWORD || "Kumar123@#",
  {
    host: process.env.DATABASE_HOST || "localhost",
    port: process.env.DATABASE_PORT || 5432,
    dialect: "postgres",
    logging: console.log,
  }
);

// Test connection
sequelize
  .authenticate()
  .then(() => console.log("Connected to PostgreSQL!"))
  .catch((err) => console.error("Connection failed:", err));

module.exports = sequelize;
```

---

### Option D: Plain `pg` (node-postgres)

#### Install

```bash
npm install pg dotenv
```

#### `db.js`

```javascript
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DATABASE_HOST || "localhost",
  port: process.env.DATABASE_PORT || 5432,
  database: process.env.DATABASE_NAME || "accounting_erp",
  user: process.env.DATABASE_USER || "postgres",
  password: process.env.DATABASE_PASSWORD || "Kumar123@#",
});

// Usage
async function testConnection() {
  const client = await pool.connect();
  const result = await client.query("SELECT * FROM lov_master LIMIT 5");
  console.log(result.rows);
  client.release();
}

testConnection();
```

---

## 5. Java / Spring Boot

### `application.properties`

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/accounting_erp
spring.datasource.username=postgres
spring.datasource.password=Kumar123@#
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=true
```

### `pom.xml` dependency

```xml
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

---

## 6. Key Tables in This Database

| Table               | Description                          |
|---------------------|--------------------------------------|
| `lov_master`        | List of Values (dropdowns)           |
| `ledger_master`     | Ledger accounts                      |
| `ledger_group`      | Ledger group categories              |
| `party_master`      | Customers & Vendors                  |
| `product_item`      | Products / Items                     |
| `user_master`       | Application users                    |
| `user_role`         | Roles & permissions                  |
| `system_setting`    | System configuration                 |
| `voucher_header`    | Voucher / Journal entries            |
| `voucher_sequence`  | Auto-numbering sequences             |

---

## 7. Troubleshooting

### PostgreSQL not running

```bash
brew services start postgresql@16
# or
pg_ctl -D /opt/homebrew/var/postgresql@16 start
```

### "database does not exist"

```bash
psql -U postgres -c "CREATE DATABASE accounting_erp;"
```

### "password authentication failed"

```bash
# Reset postgres password
psql -U postgres
ALTER USER postgres PASSWORD 'Kumar123@#';
\q
```

### "connection refused" on port 5432

```bash
# Check if PostgreSQL is listening
lsof -i :5432

# If nothing shows, start the service
brew services restart postgresql@16
```

### Special characters in password not working

Always URL-encode the password in connection strings:

| Character | Encoded |
|-----------|---------|
| `@`       | `%40`   |
| `#`       | `%23`   |
| `+`       | `%2B`   |
| `/`       | `%2F`   |
| `%`       | `%25`   |
| `!`       | `%21`   |
