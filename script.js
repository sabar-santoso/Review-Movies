const slides = Array.from(document.querySelectorAll(".slide"));
const prevButton = document.querySelector(".prev-btn");
const nextButton = document.querySelector(".next-btn");
const dotsContainer = document.querySelector(".slide-dots");
let currentSlide = 0;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;

  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === currentSlide);
  });

  dotsContainer.querySelectorAll("button").forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === currentSlide);
    dot.setAttribute("aria-current", dotIndex === currentSlide ? "true" : "false");
  });
}

function prevSlide() {
  showSlide(currentSlide - 1);
}

function nextSlide() {
  showSlide(currentSlide + 1);
}

slides.forEach((slide, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Tampilkan slide ${index + 1}`);
  dot.addEventListener("click", () => showSlide(index));
  dotsContainer.appendChild(dot);
});

prevButton.addEventListener("click", prevSlide);
nextButton.addEventListener("click", nextSlide);
showSlide(0);

const ratingGroups = document.querySelectorAll(".ratings");

ratingGroups.forEach((group) => {
  const productId = group.dataset.productid;

  for (let rating = 1; rating <= 5; rating += 1) {
    const star = document.createElement("span");
    star.textContent = "★";
    star.dataset.rating = String(rating);
    star.setAttribute("role", "button");
    star.setAttribute("tabindex", "0");
    star.setAttribute("aria-label", `Beri ${rating} dari 5 bintang`);
    group.appendChild(star);
  }

  const savedRatings = JSON.parse(localStorage.getItem("movieRatings") || "{}");
  if (savedRatings[productId]) {
    paintRating(group, Number(savedRatings[productId]));
  }
});

function paintRating(group, rating) {
  group.querySelectorAll("span").forEach((star) => {
    const selected = Number(star.dataset.rating) <= rating;
    star.classList.toggle("selected", selected);
    star.setAttribute("aria-pressed", selected ? "true" : "false");
  });
}

function saveRating(group, star) {
  const productId = group.dataset.productid;
  const rating = Number(star.dataset.rating);
  const savedRatings = JSON.parse(localStorage.getItem("movieRatings") || "{}");

  savedRatings[productId] = rating;
  localStorage.setItem("movieRatings", JSON.stringify(savedRatings));
  paintRating(group, rating);
}

ratingGroups.forEach((group) => {
  group.addEventListener("click", (event) => {
    const star = event.target.closest("span[data-rating]");
    if (star) saveRating(group, star);
  });

  group.addEventListener("keydown", (event) => {
    const star = event.target.closest("span[data-rating]");
    if (star && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      saveRating(group, star);
    }
  });
});

// Upload a review and append it to the Top Reviews section.
const uploadForm = document.getElementById("upload-form");
const imageInput = document.getElementById("image");
const contentInput = document.getElementById("content");
const reviewsList = document.querySelector(".reviews-list");

uploadForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const imageFile = imageInput.files[0];
  const reviewText = contentInput.value.trim();

  if (!imageFile || !reviewText) {
    alert("Pilih gambar dan tuliskan review terlebih dahulu.");
    return;
  }

  if (!imageFile.type.startsWith("image/")) {
    alert("File yang dipilih harus berupa gambar.");
    return;
  }

  const reader = new FileReader();

  reader.addEventListener("load", () => {
    const emptyMessage = reviewsList.querySelector(".empty-review");
    if (emptyMessage) emptyMessage.closest(".review-card").remove();

    const reviewCard = document.createElement("article");
    reviewCard.className = "review-card";

    const uploadedImage = document.createElement("img");
    uploadedImage.src = reader.result;
    uploadedImage.alt = "Gambar yang diunggah untuk review";

    const paragraph = document.createElement("p");
    paragraph.textContent = reviewText;

    reviewCard.append(uploadedImage, paragraph);
    reviewsList.prepend(reviewCard);
    uploadForm.reset();
  });

  reader.addEventListener("error", () => {
    alert("Gambar gagal dibaca. Silakan coba file lain.");
  });

  reader.readAsDataURL(imageFile);
});
