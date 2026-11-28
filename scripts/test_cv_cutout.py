import cv2
import numpy as np

def clean_cutout():
    img = cv2.imread('public/kartun profil.png')
    h, w = img.shape[:2]
    
    # The background is a very smooth gradient from top (164, 155, 155) to bottom (145, 137, 137)
    # The person is in a dark black suit (values < 50), white shirt (>200), skin tones (distinct hue/chroma).
    # Let's inspect the corner and border pixels:
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Let's use GrabCut with a rectangle around the person
    # Person is centered: margins are left 200, right 824, top 50, bottom 1500
    mask = np.zeros(img.shape[:2], np.uint8)
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    
    rect = (160, 50, w - 320, h - 60)
    print("Running GrabCut...")
    cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 4, cv2.GC_INIT_WITH_RECT)
    
    mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    
    # Smooth edges with Gaussian blur to prevent jagged pixel edges
    alpha = (mask2 * 255).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (5, 5), 0)
    
    b, g, r = cv2.split(img)
    rgba = cv2.merge([b, g, r, alpha])
    cv2.imwrite('public/kartun-profil-cutout.png', rgba)
    print("GrabCut complete! Saved to public/kartun-profil-cutout.png")

if __name__ == "__main__":
    clean_cutout()
