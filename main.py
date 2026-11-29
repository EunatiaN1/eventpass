import os
import random
import hashlib
from datetime import datetime, timedelta, timezone
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from supabase import create_client, Client
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Supabase Client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- Models ---
class OTPRequest(BaseModel):
    email: EmailStr

class OTPVerify(BaseModel):
    email: EmailStr
    code: str

class CheckoutRequest(BaseModel):
    event_id: int

# --- Helper Functions ---
def hash_code(code: str) -> str:
    # Simple SHA256 hash for the OTP
    return hashlib.sha256(code.encode()).hexdigest()

# --- Endpoints ---

@app.get("/api/events")
def get_events():
    return [
        {"id": 1, "name": "Cape Town Electronic Music Festival", "date": "10 Jan 2027", "price": 500},
        {"id": 2, "name": "AfroFuture Johannesburg", "date": "24 Dec 2026", "price": 1000},
        {"id": 3, "name": "Soweto Sunset Jazz Sessions", "date": "06 Dec 2026", "price": 400}
    ]

@app.post("/api/auth/send-otp")
def send_otp(req: OTPRequest):
    # 1. Generate a 6-digit code
    code = str(random.randint(100000, 999999))
    code_hash = hash_code(code)
    
    # 2. Set expiry (5 minutes from now)
    expires_at = (datetime.now(timezone.utc) + timedelta(minutes=5)).isoformat()
    
    # 3. Save to Supabase
    try:
        # Optional: Delete any old active OTPs for this email first
        supabase.table("otp_challenges").delete().eq("email", req.email).execute()
        
        supabase.table("otp_challenges").insert({
            "email": req.email,
            "code_hash": code_hash,
            "expires_at": expires_at
        }).execute()
        
        # IN PRODUCTION: Send email here via Resend/SendGrid.
        # For now, we print it to the terminal so you can see it!
        print(f"\n=== OTP FOR {req.email} IS: {code} ===\n")
        
        return {"message": "OTP sent successfully", "debug_code": code}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/auth/verify-otp")
def verify_otp(req: OTPVerify):
    # 1. Fetch the OTP record
    res = supabase.table("otp_challenges").select("*").eq("email", req.email).eq("consumed", False).execute()
    
    if not res.data:
        raise HTTPException(status_code=400, detail="No active OTP found for this email")
        
    otp_record = res.data[0]
    
    # 2. Check attempts
    if otp_record["attempts"] >= 5:
        raise HTTPException(status_code=400, detail="Too many attempts. Please request a new code.")

    # 3. Check expiry
    expires_at = datetime.fromisoformat(otp_record["expires_at"].replace("Z", "+00:00"))
    if datetime.now(timezone.utc) > expires_at:
        raise HTTPException(status_code=400, detail="OTP has expired")

    # 4. Verify the code
    if otp_record["code_hash"] != hash_code(req.code):
        # Increment failed attempts
        supabase.table("otp_challenges").update({"attempts": otp_record["attempts"] + 1}).eq("id", otp_record["id"]).execute()
        raise HTTPException(status_code=400, detail="Invalid OTP")

    # 5. Success! Mark as consumed
    supabase.table("otp_challenges").update({"consumed": True}).eq("id", otp_record["id"]).execute()
    
    return {"status": "success", "message": "Logged in successfully", "token": "mock-jwt-token-here"}

@app.post("/api/checkout")
def checkout(req: CheckoutRequest):
    return {"status": "success", "message": f"Ticket for event {req.event_id} purchased!"}