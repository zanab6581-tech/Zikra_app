const firebaseConfig = {
  apiKey: "AIzaSyCJE7AeKs2U9GpKvIz59dGi7g8WfcmU0SI",
  authDomain: "test-project-74369.firebaseapp.com",
  projectId: "test-project-74369",
  storageBucket: "test-project-74369.firebasestorage.app",
  messagingSenderId: "865414642898",
  appId: "1:865414642898:web:d1d9bfabe44324e0ce810b",
  measurementId: "G-7D8KHC9QQM"
};

const app = firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Intersection Observer for fade-in animations on scroll
    const sections = document.querySelectorAll('.category-section');
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // 3. Search Functionality
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchButton');
    const overlay = document.getElementById('overlay');
    const categories = document.querySelectorAll('.category-section');
    const noResultsMsg = document.getElementById('noResults');
    const searchResultsMessage = document.getElementById('searchResultsMessage');
    const searchQueryText = document.getElementById('searchQueryText');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    
    // Focus overlay logic
    searchInput.addEventListener('focus', () => {
        overlay.classList.add('active');
    });

    searchInput.addEventListener('blur', () => {
        overlay.classList.remove('active');
    });

    // Search Execution
    const executeSearch = () => {
        const query = searchInput.value.trim().toLowerCase();
        
        if (query === '') {
            resetSearch();
            return;
        }

        let hasResults = false;

        categories.forEach(category => {
            const searchTerms = category.getAttribute('data-search').toLowerCase();
            const categoryTitle = category.querySelector('h2').textContent.toLowerCase();
            const categoryDesc = category.querySelector('p').textContent.toLowerCase();
            
            // Check if query matches any data attribute or text content
            if (searchTerms.includes(query) || categoryTitle.includes(query) || categoryDesc.includes(query)) {
                category.style.display = 'block';
                // Trigger animation slightly delayed
                setTimeout(() => category.classList.add('visible'), 50);
                hasResults = true;
            } else {
                category.style.display = 'none';
                category.classList.remove('visible');
            }
        });

        // Show/Hide Messages
        if (hasResults) {
            noResultsMsg.classList.add('hidden');
            searchResultsMessage.classList.remove('hidden');
            searchQueryText.textContent = `نتائج البحث عن: "${query}"`;
        } else {
            noResultsMsg.classList.remove('hidden');
            searchResultsMessage.classList.add('hidden');
        }
        
        // Scroll slightly down so user sees results
        window.scrollTo({
            top: document.querySelector('.categories-wrapper').offsetTop - 100,
            behavior: 'smooth'
        });
    };

    const resetSearch = () => {
        searchInput.value = '';
        categories.forEach(category => {
            category.style.display = 'block';
            // Re-apply visible class if it was already animated
            if (category.getBoundingClientRect().top < window.innerHeight) {
                category.classList.add('visible');
            }
        });
        noResultsMsg.classList.add('hidden');
        searchResultsMessage.classList.add('hidden');
    };

    // Event Listeners for Search
    searchButton.addEventListener('click', executeSearch);
    
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            executeSearch();
            searchInput.blur();
        }
    });

    clearSearchBtn.addEventListener('click', resetSearch);

    // 4. Customization Handlers (Interactive feedback & Firebase integration)
    const setupCustomization = () => {
        const buttons = document.querySelectorAll('.btn-primary');
        buttons.forEach(btn => {
            btn.addEventListener('click', async function(e) {
                const panel = this.closest('.panel-content');
                const input = panel.querySelector('input, textarea');
                
                if (input && input.value.trim() !== '') {
                    const originalText = this.textContent;
                    this.textContent = 'جاري الحفظ...';
                    this.style.backgroundColor = '#f59e0b'; // Pending state (Orange)
                    this.disabled = true;
                    
                    try {
                        const customType = input.id === 'mugText' ? 'Mug Customization' : 'Letter Customization';
                        
                        await db.collection("customizations").add({
                            type: customType,
                            content: input.value.trim(),
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        });

                        this.textContent = 'تم الحفظ بنجاح! ✓';
                        this.style.backgroundColor = '#10b981'; // Success Green
                        input.value = ''; // Clear input field
                    } catch (error) {
                        console.error("Error saving customization:", error);
                        this.textContent = 'حدث خطأ!';
                        this.style.backgroundColor = '#ef4444'; // Error Red
                    }
                    
                    setTimeout(() => {
                        this.textContent = originalText;
                        this.style.backgroundColor = ''; // Revert to CSS default
                        this.disabled = false;
                    }, 3000);
                } else {
                    // Small shake animation for empty input
                    if(input) {
                        input.style.borderColor = '#ef4444'; // Error Red
                        input.style.transform = 'translateX(5px)';
                        setTimeout(() => input.style.transform = 'translateX(-5px)', 100);
                        setTimeout(() => input.style.transform = 'translateX(5px)', 200);
                        setTimeout(() => input.style.transform = 'translateX(0)', 300);
                        
                        setTimeout(() => {
                            input.style.borderColor = '';
                        }, 2000);
                    }
                }
            });
        });
    };

    setupCustomization();
    
    // Initial display trigger for first elements
    setTimeout(() => {
        sections.forEach(section => {
            if (section.getBoundingClientRect().top < window.innerHeight) {
                section.classList.add('visible');
            }
        });
    }, 300);
});
