import qrcode
import io
import base64
from PIL import Image
from typing import Dict, Any

class TraceabilityService:
    @staticmethod
    def generate_qr_base64(batch_id: str) -> str:
        # Generate QR code for the batch tracking URL
        # For demo, the tracking URL would be something like http://localhost:3000/track/{batch_id}
        tracking_url = f"http://localhost:3000/track/{batch_id}"
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_L,
            box_size=10,
            border=4,
        )
        qr.add_data(tracking_url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        return f"data:image/png;base64,{img_str}"

    @staticmethod
    def simulate_ocr(image_content: bytes) -> Dict[str, Any]:
        # Simulate OCR extraction of a lab report
        # In a real app, we'd use pytesseract here
        return {
            "purity": "98.5%",
            "contaminants": "None detected",
            "heavy_metals": "Below safety limit",
            "active_compounds": "Verified",
            "batch_match": "Confirmed"
        }

    @staticmethod
    def simulate_herb_verification(image_content: bytes, claimed_herb: str) -> Dict[str, Any]:
        # Simulate AI-based herb classification
        # In a real app, we'd use a TensorFlow/PyTorch model here
        herbs = ["tulsi", "ashwagandha", "neem", "brahmi", "triphala"]
        herb = claimed_herb.lower()
        
        is_verified = herb in herbs
        confidence = 0.95 if is_verified else 0.12
        
        return {
            "verified": is_verified,
            "confidence": confidence,
            "herb_identified": herb if is_verified else "Unknown"
        }
