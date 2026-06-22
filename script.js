/* ==========================================
   Smirk Dental Clinic - Interactive client logic
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Element Selectors ---
  const header = document.getElementById('main-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  
  const modal = document.getElementById('appointment-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const openModalButtons = document.querySelectorAll('.open-modal-btn');
  const appointmentForm = document.getElementById('appointment-form');
  const serviceSelect = document.getElementById('dental-service');

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');

  // --- 1. Sticky Header Shrink on Scroll ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('shrunk');
    } else {
      header.classList.remove('shrunk');
    }
    
    // --- Scroll Spy: Navigation Active Links ---
    let currentSectionId = 'home';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // --- 2. Mobile Drawer Navigation Toggle ---
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });

  // Close Mobile Drawer when a link is clicked
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('open');
      mobileNav.classList.remove('open');
    });
  });

  // --- 3. Appointment Modal Handling ---
  const openModal = (serviceName = '') => {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Stop background scrolling
    
    // Pre-select service if specified
    if (serviceName && serviceSelect) {
      // Find matching option value
      for (let option of serviceSelect.options) {
        if (option.value.toLowerCase() === serviceName.toLowerCase()) {
          serviceSelect.value = option.value;
          break;
        }
      }
    }
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = ''; // Restore background scrolling
    appointmentForm.reset();
  };

  // Attach modal trigger to all book buttons
  openModalButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // If service card contains service attribute
      const serviceAttr = btn.getAttribute('data-service');
      openModal(serviceAttr || '');
    });
  });

  closeModalBtn.addEventListener('click', closeModal);

  // Close modal when clicking outside the container
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // --- 4. WhatsApp Appointment Form Compiler ---
  appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Retrieve input values
    const name = document.getElementById('patient-name').value.trim();
    const phone = document.getElementById('patient-phone').value.trim();
    const service = serviceSelect.value;
    const datetimeInput = document.getElementById('appointment-date').value;
    const message = document.getElementById('patient-message').value.trim();

    // Quick validations
    if (!name || !phone || !service || !datetimeInput) {
      alert('Please fill out all required fields marked with *');
      return;
    }

    // Format preferred date & time for WhatsApp readability
    let formattedDate = datetimeInput;
    try {
      const dateObj = new Date(datetimeInput);
      if (!isNaN(dateObj.getTime())) {
        const options = { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        };
        formattedDate = dateObj.toLocaleDateString('en-US', options);
      }
    } catch (err) {
      console.error("Date formatting failed, falling back to raw input value", err);
    }

    // Compile WhatsApp message string
    const clinicWhatsAppNumber = "919811015288"; // Target phone number formatted for WhatsApp API
    
    let whatsappText = `*NEW APPOINTMENT REQUEST*\n`;
    whatsappText += `=========================\n`;
    whatsappText += `*Patient Name:* ${name}\n`;
    whatsappText += `*Phone Number:* ${phone}\n`;
    whatsappText += `*Service:* ${service}\n`;
    whatsappText += `*Preferred Slot:* ${formattedDate}\n`;
    if (message) {
      whatsappText += `*Message/Symptoms:* ${message}\n`;
    }
    whatsappText += `=========================\n`;
    whatsappText += `_Submitted via Smirk Dental Vasant Kunj Homepage_`;

    // Encode text payload
    const encodedText = encodeURIComponent(whatsappText);
    const whatsappUrl = `https://wa.me/${clinicWhatsAppNumber}?text=${encodedText}`;

    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');

    // Close the modal
    closeModal();
  });
});
