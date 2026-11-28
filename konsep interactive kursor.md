# Konsep yang diharapkan 

CURSOR kiri       tengah       kanan 👈 🙂 👉 [LEFT]     [CENTER]    [RIGHT] \          |          / \_________|________/ smooth transition 

# Ketika kursor bergerak 

Cursor kiri ↓ LEFT  ←  CENTER 

# Kursor Kembali ketengah 

LEFT  →  CENTER  ← RIGHT 

# Kursor kekanan 

CENTER  →  RIGHT 

# dan juga tambahkan: 

- smooth cursor interpolation 

- subtle 3D parallax 

- sedikit vertical response 

- cinematic glow mengikuti cursor 

- fixed camera 

- responsive mobile layout 

- reduced-motion support 

# referensi bagian HTML 

<div class="ceo-stage"> <div class="ceo-character"> <img src="/assets/ceo-left.png" 

class="ceo-angle ceo-left" alt="" > <img src="/assets/ceo-center.png" class="ceo-angle ceo-center" alt="" > <img src="/assets/ceo-right.png" class="ceo-angle ceo-right" alt="" > </div> </div> 

Referensi CSS dasarnya: 

.ceo-stage { position: relative; width: min(700px, 55vw); height: 800px; perspective: 1200px; } .ceo-character { position: relative; width: 100%; height: 100%; } .ceo-angle { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: center bottom; pointer-events: none; transition: opacity 80ms linear; } .ceo-left, .ceo-right { opacity: 0; } .ceo-center { opacity: 1; 

<u>}</u> 

# Kemudian referensi JavaScript: 

const left = document.querySelector(".ceo-left"); const center = document.querySelector(".ceo-center"); const right = document.querySelector(".ceo-right"); let targetX = 0; let currentX = 0; window.addEventListener("pointermove", (event) => { targetX = (event.clientX / window.innerWidth) * 2 - 1; }); function animate() { currentX += (targetX - currentX) * 0.075; let leftOpacity = 0; let centerOpacity = 0; let rightOpacity = 0; if (currentX < 0) { leftOpacity = Math.abs(currentX); centerOpacity = 1 - Math.abs(currentX); } else { rightOpacity = currentX; centerOpacity = 1 - currentX; } left.style.opacity = leftOpacity; center.style.opacity = centerOpacity; right.style.opacity = rightOpacity; requestAnimationFrame(animate); } animate(); 

# **Tetapi saya ingin kita buat satu level lebih tinggi** 

Ada satu masalah dengan tiga gambar tersebut ketiga gambar masih merupakan **render terpisah** , sehingga kalau diperhatikan dengan sangat dekat mungkin terdapat sedikit perbedaan wajah/background. 

Untuk versi production saya menyarankan: 

5angle 

-15°       -7°       0°       +7°       +15° 👈 ◀ 🙂 ▶ 👉 LEFT 2    LEFT 1    CENTER    RIGHT 1   RIGHT 2 

Dengan 

ceo-left-15.png ceo-left-7.png ceo-center.png ceo-right-7.png ceo-right-15.png 

# Kemudian kursor 

x = -1.0       → LEFT 15° x = -0.5       → LEFT 7° x =  0.0       → CENTER x = +0.5       → RIGHT 7° x = +1.0       → RIGHT 15° 

