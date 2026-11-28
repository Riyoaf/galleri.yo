import sys
from rembg import remove
from PIL import Image

def process_avatar():
    input_path = "public/kartun profil.png"
    output_path = "public/kartun-profil-transparent.png"
    
    print(f"Reading {input_path}...")
    inp = Image.open(input_path)
    
    print("Removing background with rembg...")
    out = remove(inp)
    
    print(f"Saving transparent cutout to {output_path}...")
    out.save(output_path, "PNG")
    
    # Also save as kartun-profil.png to overwrite or update
    out.save("public/kartun-profil.png", "PNG")
    print("Done! Transparent avatar created successfully.")

if __name__ == "__main__":
    process_avatar()
