const jobContainer = document.getElementById('jobContainer');
const searchBar = document.getElementById('searchBar');
const categoryFilter = document.getElementById('categoryFilter');
const themeToggle = document.getElementById('themeToggle');

let allJobs = [];

// --- Dark Mode Logic ---
const initTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '☀️ Light Mode';
    }
};

const toggleTheme = () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    let targetTheme = 'light';
    let buttonText = '🌙 Dark Mode';

    if (currentTheme !== 'dark') {
        targetTheme = 'dark';
        buttonText = '☀️ Light Mode';
    }

    document.documentElement.setAttribute('data-theme', targetTheme);
    localStorage.setItem('theme', targetTheme);
    themeToggle.innerHTML = buttonText;
};

themeToggle.addEventListener('click', toggleTheme);
initTheme();

// --- Job Portal Logic ---

// NEW: Helper function to assign an emoji sticker based on the category name
const getCategorySticker = (category) => {
    const cat = category.toLowerCase();
    if (cat.includes('software') || cat.includes('dev')) return '💻';
    if (cat.includes('design')) return '🎨';
    if (cat.includes('marketing') || cat.includes('sales')) return '📈';
    if (cat.includes('data')) return '📊';
    if (cat.includes('customer') || cat.includes('support')) return '🎧';
    if (cat.includes('writing') || cat.includes('copy')) return '✍️';
    if (cat.includes('product')) return '📦';
    if (cat.includes('finance') || cat.includes('legal')) return '⚖️';
    return '💼'; // Default sticker
};

const populateCategories = (jobs) => {
    const uniqueCategories = [...new Set(jobs.map(job => job.category))];
    const optionsHtml = `<option value="All">All Categories</option>` + 
        uniqueCategories.map(category => `<option value="${category}">${category}</option>`).join('');
    categoryFilter.innerHTML = optionsHtml;
};

const fetchJobs = async () => {
    try {
        jobContainer.innerHTML = '<div class="loader"></div>';
        const response = await fetch('https://remotive.com/api/remote-jobs?limit=15');
        const data = await response.json();
        
        allJobs = data.jobs; 
        populateCategories(allJobs); 
        displayJobs(allJobs); 
    } catch (error) {
        jobContainer.innerHTML = `<p class="message" style="color: red;">Failed to load jobs.</p>`;
        console.error(error);
    }
};

const displayJobs = (jobArray) => {
    if (jobArray.length === 0) {
        jobContainer.innerHTML = `<p class="message">No jobs found matching your criteria.</p>`;
        return;
    }

    const htmlString = jobArray.map(({ title, company_name, category, url }, index) => {
        // Get the matching sticker for this job's category
        const sticker = getCategorySticker(category);
        
        return `
        <div class="job-card" style="animation-delay: ${index * 0.1}s">
            <h3><span style="font-size: 1.2em; margin-right: 8px;">${sticker}</span>${title}</h3>
            <p><strong>Company:</strong> <span class="company-badge">${company_name}</span></p>
            <p><strong>Category:</strong> ${category}</p>
            <a href="${url}" target="_blank" class="apply-btn">Apply Now</a>
        </div>
        `;
    }).join('');

    jobContainer.innerHTML = htmlString;
};

const handleFilter = () => {
    const searchText = searchBar.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredJobs = allJobs.filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchText) || 
                              job.company_name.toLowerCase().includes(searchText);
        const matchesCategory = selectedCategory === 'All' || job.category.includes(selectedCategory);
        return matchesSearch && matchesCategory;
    });

    displayJobs(filteredJobs);
};

searchBar.addEventListener('input', handleFilter);
categoryFilter.addEventListener('change', handleFilter);

fetchJobs();