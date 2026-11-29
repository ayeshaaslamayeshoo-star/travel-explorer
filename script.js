
/* =========================================
   CONTACT FORM
========================================= */

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const contactData = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            subject: document.getElementById("subject").value.trim(),
            message: document.getElementById("message").value.trim(),
            date: new Date().toLocaleString()
        };

        const formStatus = document.getElementById("form-status");

        // Save messages locally
        let messages = [];

        try {
            messages = JSON.parse(
                localStorage.getItem("contactMessages")
            ) || [];
        } catch (error) {
            messages = [];
        }

        messages.push(contactData);

        localStorage.setItem(
            "contactMessages",
            JSON.stringify(messages)
        );

        // Try connecting to backend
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

                formStatus.textContent =
                    "Your message has been submitted successfully!";

                contactForm.reset();

            } else {

                formStatus.textContent =
                    result.message || "Message could not be submitted.";

            }

        } catch (error) {

            // Message is saved in browser storage
            formStatus.textContent =
                "Your message is saved on this browser, but the online server is not connected yet.";

            console.log("Contact Form Error:", error);

        }

    });

}


/* =========================================
   DESTINATION ELEMENTS
========================================= */

const searchInput = document.getElementById("destination-search");

const backendContainer = document.getElementById(
    "backend-destinations"
);


/* =========================================
   MODAL ELEMENTS
========================================= */

const destinationModal = document.getElementById(
    "destination-modal"
);

const modalTitle = document.getElementById("modal-title");

const modalLocation = document.getElementById(
    "modal-location"
);

const modalDescription = document.getElementById(
    "modal-description"
);

const modalGallery = document.getElementById(
    "modal-gallery"
);

const closeModal = document.getElementById(
    "close-modal"
);


/* =========================================
   DESTINATION DATA
========================================= */

let destinationsData = [];


/* =========================================
   CORRECT IMAGE URL FUNCTION
========================================= */

function getImageUrl(imagePath) {

    if (!imagePath) {
        return "";
    }

    // Already a complete URL
    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    // Clean image path
    let path = imagePath
        .replace(/^\.\/+/, "")
        .replace(/^\/+/, "");

    // Remove images folder if present
    path = path.replace(/^images\//i, "");

    // Images are uploaded in root folder
    return "/" + path;
}


/* =========================================
   CLOSE DESTINATION MODAL
========================================= */

function closeDestinationModal() {

    if (destinationModal) {

        destinationModal.classList.remove("active");

    }

}


/* =========================================
   CLOSE BUTTON
========================================= */

if (closeModal) {

    closeModal.addEventListener(
        "click",
        closeDestinationModal
    );

}


/* =========================================
   CLICK OUTSIDE MODAL
========================================= */

if (destinationModal) {

    destinationModal.addEventListener(
        "click",
        function(event) {

            if (event.target === destinationModal) {

                closeDestinationModal();

            }

        }
    );

}


/* =========================================
   ESCAPE KEY
========================================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Escape") {

            closeDestinationModal();

        }

    }
);


/* =========================================
   OPEN DESTINATION POPUP
========================================= */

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


    /* Destination Name */

    const name = place
        ? place.name
        : card.querySelector("h3").textContent;


    /* Destination Location */

    const location = place
        ? place.location
        : (
            card.querySelector(".location")
                ? card.querySelector(".location").textContent
                : "Pakistan"
        );


    /* Destination Description */

    const description = place
        ? place.description
        : (
            card.querySelectorAll("p")[1]
                ? card.querySelectorAll("p")[1].textContent
                : ""
        );


    /* Display Details */

    modalTitle.textContent = name;

    modalLocation.textContent = "📍 " + location;

    modalDescription.textContent = description;


    /* Clear Old Images */

    modalGallery.innerHTML = "";


    /* Get Destination Images */

    let images = [];

    if (
        place &&
        Array.isArray(place.images) &&
        place.images.length > 0
    ) {

        images = place.images.slice();

    } else if (place && place.image) {

        images = [place.image];

    } else {

        const cardImage = card
            ? card.querySelector("img")
            : null;

        if (cardImage) {

            images = [
                cardImage.getAttribute("src")
            ];

        }

    }


    /* Remove Duplicate Images */

    images = [...new Set(images)];


    /* Display Gallery Images */

    images.forEach(function(imagePath) {

        const galleryImage = document.createElement("img");

        galleryImage.src = getImageUrl(imagePath);

        galleryImage.alt = name;

        galleryImage.loading = "lazy";

        galleryImage.onerror = function() {

            console.log(
                "Image could not load:",
                galleryImage.src
            );

        };

        modalGallery.appendChild(galleryImage);

    });


    /* Open Modal */

    destinationModal.classList.add("active");

}


/* =========================================
   EXISTING DESTINATION CARDS
========================================= */

const existingCards = document.querySelectorAll(
    ".destination-container .destination-card"
);


/* =========================================
   CONNECT EXISTING CARDS
========================================= */

existingCards.forEach(function(card) {

    const button = card.querySelector(".explore-btn");

    if (!button) {
        return;
    }

    button.addEventListener(
        "click",
        function(event) {

            event.preventDefault();

            event.stopPropagation();


            /* Destination Name */

            const cardName = card.querySelector("h3")
                .textContent
                .toLowerCase()
                .replace(" valley", "")
                .trim();


            /* Destination Image */

            const cardImage = card.querySelector("img");

            const imageName = cardImage
                ? cardImage
                    .getAttribute("src")
                    .split("/")
                    .pop()
                    .split(".")[0]
                : "";


            /* Find Destination */

            const place = destinationsData.find(
                function(destination) {

                    const destinationName = (
                        destination.name || ""
                    )
                        .toLowerCase()
                        .replace(" valley", "")
                        .trim();


                    const destinationImage = destination.image
                        ? destination.image
                            .split("/")
                            .pop()
                            .split(".")[0]
                        : "";


                    return (
                        destinationName === cardName ||
                        destinationImage === imageName
                    );

                }
            );


            /* Open Popup */

            openDestinationPopup(place, card);

        }
    );

});


/* =========================================
   DISPLAY DESTINATION CARDS
========================================= */

function displayDestinations(places) {

    if (!backendContainer) {
        return;
    }


    /* Clear Previous Cards */

    backendContainer.innerHTML = "";


    /* Create Cards */

    places.forEach(function(place) {

        const card = document.createElement("div");

        card.className = "destination-card";


        /* Destination Image */

        const image = document.createElement("img");

        image.src = getImageUrl(place.image);

        image.alt = place.name;

        image.loading = "lazy";

        image.onerror = function() {

            console.log(
                "Destination image not found:",
                image.src
            );

        };


        /* Destination Name */

        const heading = document.createElement("h3");

        heading.textContent = place.name;


        /* Destination Location */

        const location = document.createElement("p");

        location.className = "location";

        location.textContent = "📍 " + place.location;


        /* Destination Description */

        const description = document.createElement("p");

        description.textContent = place.description;


        /* Explore More Button */

        const button = document.createElement("button");

        button.type = "button";

        button.className = "explore-btn";

        button.textContent = "Explore More";


        /* Explore More Click */

        button.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                event.stopPropagation();

                openDestinationPopup(place, card);

            }
        );


        /* Add Elements */

        card.appendChild(image);

        card.appendChild(heading);

        card.appendChild(location);

        card.appendChild(description);

        card.appendChild(button);


        /* Add Card */

        backendContainer.appendChild(card);

    });

}


/* =========================================
   LOAD DESTINATIONS FROM JSON
========================================= */

fetch("/destinations.json")

    .then(function(response) {

        if (!response.ok) {

            throw new Error(
                "Destinations file could not be loaded."
            );

        }

        return response.json();

    })

    .then(function(data) {

        /* Save Data */

        destinationsData = data;


        /* Display Destinations */

        displayDestinations(data);


        /* Search Function */

        if (searchInput) {

            searchInput.addEventListener(
                "input",
                function() {

                    const query = searchInput.value
                        .toLowerCase()
                        .trim();


                    /* Filter Existing Cards */

                    existingCards.forEach(
                        function(card) {

                            const cardText = card.textContent
                                .toLowerCase();

                            card.style.display =
                                cardText.includes(query)
                                    ? ""
                                    : "none";

                        }
                    );


                    /* Filter JSON Data */

                    const filteredPlaces = data.filter(
                        function(place) {

                            const name = (
                                place.name || ""
                            ).toLowerCase();

                            const location = (
                                place.location || ""
                            ).toLowerCase();

                            const province = (
                                place.province || ""
                            ).toLowerCase();


                            return (
                                name.includes(query) ||
                                location.includes(query) ||
                                province.includes(query)
                            );

                        }
                    );


                    /* Display Results */

                    displayDestinations(filteredPlaces);

                }
            );

        }

    })

    .catch(function(error) {

        console.log(
            "Destinations Error:",
            error
        );

    });
