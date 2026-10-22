import os
import sys
import json
import re
from PIL import Image, ImageDraw, ImageFont
import urllib.request

PROJ_CRM_LOGOS = "C:/Users/melvi/Downloads/Prop Firm CRM/project/public/logos"
AI_SAAS_LOGOS = "C:/Users/melvi/Downloads/AI Saas CRM/project/public/logos"
BROKER_RATINGS_LOGOS = "C:/OpenclawAISE/Forex Brokers/forexbrokeratings/public/logos"

os.makedirs(PROJ_CRM_LOGOS, exist_ok=True)
os.makedirs(AI_SAAS_LOGOS, exist_ok=True)
os.makedirs(BROKER_RATINGS_LOGOS, exist_ok=True)

TARGET_SIZE = (256, 256)
CONTENT_BOX = 210 # Fit within 210x210 to leave 23px breathing room padding around

def standardize_image(src_path, dest_path):
    """Normalize any image into a standardized 256x256 RGBA image, preserving aspect ratio."""
    try:
        img = Image.open(src_path).convert("RGBA")
        
        # If image has an alpha channel, find bbox of visible content
        bbox = img.getbbox()
        if bbox:
            img = img.crop(bbox)
            
        # Calculate aspect ratio preserving resize
        w, h = img.size
        scale = min(CONTENT_BOX / w, CONTENT_BOX / h)
        new_w = max(1, int(w * scale))
        new_h = max(1, int(h * scale))
        
        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        
        # Create standardized transparent 256x256 canvas
        canvas = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
        offset_x = (TARGET_SIZE[0] - new_w) // 2
        offset_y = (TARGET_SIZE[1] - new_h) // 2
        
        canvas.paste(resized, (offset_x, offset_y), resized)
        canvas.save(dest_path, "PNG", optimize=True)
        return True
    except Exception as e:
        print(f"Error standardizing {src_path}: {e}")
        return False

def create_branded_monogram(name, color_hex, dest_path):
    """Generate a crisp standardized 256x256 neon badge when no clean logo image exists."""
    canvas = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    
    # Outer rounded rectangle card in dark arena style
    # Draw dark glowing background circle/rounded rect
    margin = 12
    draw.rounded_rectangle([margin, margin, TARGET_SIZE[0] - margin, TARGET_SIZE[1] - margin], radius=48, fill=(12, 15, 30, 240), outline=(0, 229, 255, 100), width=3)
    
    # Inner subtle glow
    draw.rounded_rectangle([margin + 6, margin + 6, TARGET_SIZE[0] - margin - 6, TARGET_SIZE[1] - margin - 6], radius=42, outline=(191, 95, 255, 60), width=2)
    
    # Text initials
    words = re.sub(r'[^a-zA-Z0-9 ]', ' ', name).strip().split()
    if not words:
        initials = "??"
    elif len(words) == 1:
        initials = words[0][:2].upper()
    else:
        initials = (words[0][0] + words[1][0]).upper()
        
    try:
        font = ImageFont.truetype("arial.ttf", 80)
    except:
        font = ImageFont.load_default()
        
    # Center text
    bbox = draw.textbbox((0, 0), initials, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    text_x = (TARGET_SIZE[0] - text_w) // 2
    text_y = (TARGET_SIZE[1] - text_h) // 2 - 8
    
    # Draw text with subtle cyan glow
    draw.text((text_x + 1, text_y + 1), initials, fill=(0, 229, 255, 150), font=font)
    draw.text((text_x, text_y), initials, fill=(255, 255, 255, 255), font=font)
    
    canvas.save(dest_path, "PNG", optimize=True)
    return True

print("Logo standardizer utility initialized.")
