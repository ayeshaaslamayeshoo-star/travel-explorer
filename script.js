
// Get Contact Form
const contactForm = document.getElementById("contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const contactData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            subject: document.getElementById("subject").value,
            message: document.getElementById("message").value,
            date: new Date().toLocaleString()
        };

        let messages = JSON.parse(localStorage.getItem("contactMessages")) || [];
        messages.push(contactData);

        localStorage.setItem("contactMessages", JSON.stringify(messages));

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(contactData)
            });

            const result = await response.json();

            if (response.ok) {
                document.getElementById("form-status").textContent =
                    "Your message has been submitted successfully!";

                contactForm.reset();
            } else {
                document.getElementById("form-status").textContent =
                    "Error: " + result.message;
            }

        } catch (error) {
            document.getElementById("form-status").textContent =
                "Backend connection error. Please try again.";

            console.log("Contact Form Error:", error);
        }
    });
}


// Search Elements
const searchInput = document.getElementById("destination-search");
const backendContainer = document.getElementById("backend-destinations");

// Modal Elements
const destinationModal = document.getElementById("destination-modal");
const modalTitle = document.getElementById("modal-title");
const modalLocation = document.getElementById("modal-location");
const modalDescription = document.getElementById("modal-description");
const modalGallery = document.getElementById("modal-gallery");
const closeModal = document.getElementById("close-modal");

// Destination Data
let destinationsData = [];

// Close Modal Function
function closeDestinationModal() {
    if (destinationModal) {
        destinationModal.classList.remove("active");
    }
}

// Close Button
if (closeModal) {
    closeModal.addEventListener("click", closeDestinationModal);
}

// Click Outside Modal
if (destinationModal) {
    destinationModal.addEventListener("click", function(event) {
        if (event.target === destinationModal) {
            closeDestinationModal();
        }
    });
}

// Escape Key
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeDestinationModal();
    }
});

// Open Destination Popup Function
function openDestinationPopup(place, card) {

    if (
        !destinationModal ||
        !modalTitle ||
        !modalLocation ||
        !modalDescription ||
        !modalGallery
    ) {
        console.log("Modal elements are missing.");
        return;
    }

    // Destination Name
    const name = place
        ? place.name
        : card.querySelector("h3").textContent;

    // Destination Location
    const location = place
        ? place.location
        : card.querySelector(".location").textContent;

    // Destination Description
    const description = place
        ? place.description
        : card.querySelectorAll("p")[1].textContent;

    // Display Destination Details
    modalTitle.textContent = name;
    modalLocation.textContent = "📍 " + location;
    modalDescription.textContent = description;

    // Clear Previous Images
    modalGallery.innerHTML = "";

    // Get Destination Images
    let images = [];

    if (place && Array.isArray(place.images) && place.images.length > 0) {
        images = place.images.slice();
    } else if (place && place.image) {
        images = [place.image];
    } else {
        const cardImage = card.querySelector("img");

        if (cardImage) {
            images = [cardImage.getAttribute("src")];
        }
    }

    // Remove Duplicate Images
    images = [...new Set(images)];

    // Display All Images
    images.forEach(function(imagePath) {

        const galleryImage = document.createElement("img");

        galleryImage.src = imagePath.startsWith("http")
            ? imagePath
            : "/" + imagePath.replace(/^\/+/, "");

        galleryImage.alt = name;

        galleryImage.onerror = function() {
            console.log("Image not found:", this.src);
            this.style.display = "none";
        };

        modalGallery.appendChild(galleryImage);
    });

    // Open Popup
    destinationModal.classList.add("active");
}

// Existing Destination Cards
const existingCards = document.querySelectorAll(
    ".destination-container .destination-card"
);

// Connect Existing Cards to Popup
existingCards.forEach(function(card) {

    const button = card.querySelector(".explore-btn");

    if (!button) return;

    button.addEventListener("click", function(event) {

        event.preventDefault();
        event.stopPropagation();

        // Get Destination Name
        const cardName = card.querySelector("h3").textContent
            .toLowerCase()
            .replace(" valley", "")
            .trim();

        // Get Main Image Name
        const cardImage = card.querySelector("img");

        const imageName = cardImage
            ? cardImage.getAttribute("src").split("/").pop().split(".")[0]
            : "";

        // Find Destination in Backend Data
        const place = destinationsData.find(function(destination) {

            const destinationName = destination.name
                .toLowerCase()
                .replace(" valley", "")
                .trim();

            const destinationImage = destination.image
                ? destination.image.split("/").pop().split(".")[0]
                : "";

            return destinationName === cardName ||
                   destinationImage === imageName;
        });

        // Open Popup
        openDestinationPopup(place, card);
    });
});

// Display Backend Destinations
function displayDestinations(places) {

    if (!backendContainer) return;

    backendContainer.innerHTML = "";

    places.forEach(function(place) {

        const card = document.createElement("div");
        card.className = "destination-card";

        // Destination Image
        const image = document.createElement("img");

        image.src = "/" + place.image.replace(/^\/+/, "");
        image.alt = place.name;

        image.onerror = function() {
            this.style.display = "none";
        };

        // Destination Name
        const heading = document.createElement("h3");
        heading.textContent = place.name;

        // Destination Location
        const location = document.createElement("p");
        location.className = "location";
        location.textContent = "📍 " + place.location;

        // Destination Description
        const description = document.createElement("p");
        description.textContent = place.description;

        // Explore More Button
        const button = document.createElement("button");
        button.type = "button";
        button.className = "explore-btn";
        button.textContent = "Explore More";

        // Explore More Click
        button.addEventListener("click", function(event) {
            event.preventDefault();
            event.stopPropagation();

            openDestinationPopup(place, card);
        });

        // Add Elements to Card
        card.appendChild(image);
        card.appendChild(heading);
        card.appendChild(location);
        card.appendChild(description);
        card.appendChild(button);

        // Add Card to Backend Container
        backendContainer.appendChild(card);
    });
}

// Load Destinations from Backend
fetch("/api/destinations")

    .then(function(response) {
        if (!response.ok) {
            throw new Error("Backend connection failed");
        }

        return response.json();
    })

    .then(function(data) {

        // Save Destination Data
        destinationsData = data;

        // Show All Destinations
        displayDestinations(data);

        // Search Function
        if (searchInput) {

            searchInput.addEventListener("input", function() {

                const query = searchInput.value.toLowerCase().trim();

                // Filter Existing Destination Cards
                existingCards.forEach(function(card) {

                    const cardText = card.textContent.toLowerCase();

                    card.style.display = cardText.includes(query)
                        ? ""
                        : "none";
                });

                // Filter Backend Destinations
                const filteredPlaces = data.filter(function(place) {

                    const name = (place.name || "").toLowerCase();
                    const location = (place.location || "").toLowerCase();
                    const province = (place.province || "").toLowerCase();

                    return name.includes(query) ||
                           location.includes(query) ||
                           province.includes(query);
                });

                // Display Search Results
                displayDestinations(filteredPlaces);
            });
        }
    })

    .catch(function(error) {
        console.log("Backend Error:", error);
    });
