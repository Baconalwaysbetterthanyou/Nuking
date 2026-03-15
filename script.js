// POST Requests Discovery Challenge - JavaScript
// Explore HTTP methods beyond GET: CREATE, UPDATE, DELETE operations
//
// ============================================================================
// STUDENT TODO SUMMARY - Complete these 5 challenges to master POST requests
// ============================================================================
//
// TODO 1: Implement Basic POST Request (Easy - 30 min) ⚠️
//   Location: handleCreatePost() function (~line 137)
//   Skills: fetch() API, HTTP methods, JSON serialization
//   Goal: Send data TO the API to create a new post
//
// TODO 2: Add Form Data Validation (Medium - 45 min) ⚠️
//   Location: handleCreatePost() function (~line 105)
//   Skills: Client-side validation, data sanitization, error handling
//   Goal: Validate user input before sending to API
//
// TODO 3: Enhanced Error Response Handling (Medium - 45 min) ⚠️
//   Location: handleCreatePost() catch block (~line 181)
//   Skills: HTTP status codes, user-friendly error messages
//   Goal: Provide meaningful feedback for different error scenarios
//
// TODO 4: Implement File Upload Simulation (Hard - 60 min) 🚀
//   Location: Before testAllOperations() function (~line 537)
//   Skills: FileReader API, base64 encoding, file validation
//   Goal: Add file attachment capability to post creation
//   Note: This is an EXTENSION challenge for advanced students
//
// TODO 5: Multi-Step Form Workflow (Hard - 90 min) 🚀
//   Location: End of file (~line 639)
//   Skills: State management, progressive disclosure, wizard patterns
//   Goal: Create a 3-step form wizard for better UX
//   Note: This is an EXTENSION challenge for advanced students
//
// ============================================================================
// Estimated Total Time: 3.5 - 5 hours (depending on experience level)
// Required TODOs: 1-3 | Extension TODOs: 4-5
// ============================================================================

// API Configuration - JSONPlaceholder provides a full REST API for testing
const API_BASE = 'https://jsonplaceholder.typicode.com';

// Track operations for logging and stats
let operationCount = 0;
let stats = {
    posts: 0,
    users: 0,
    comments: 0
};
let autoSaveTimer = null;
let allResults = [];
let createdPosts = []; // Store created posts for search

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    initializeForms();
    initializeAdvancedFeatures();
    loadCreatedPosts(); // Load saved posts
    loadUserProfile(); // Load user profile
    logMessage('Application initialized - Ready for CRUD operations!', 'info');
});

// Initialize advanced features
function initializeAdvancedFeatures() {
    // Load saved draft
    loadDraft();
    
    // Setup auto-save for forms
    setupAutoSave();
    
    // Setup tag suggestions
    setupTagSuggestions();
    
    // Update stats display
    updateStatsDisplay();
}

// Enhanced File Upload Functionality
function previewFile(input) {
    const file = input.files[0];
    if (!file) {
        // Clear file info when no file selected
        document.getElementById('fileInfo').innerHTML = '<small>Select an image to preview</small>';
        document.getElementById('filePreview').style.display = 'none';
        return;
    }
    
    // Show file info
    const fileSize = (file.size / 1024).toFixed(2) + ' KB';
    document.getElementById('fileInfo').innerHTML = `
        <strong>📎 ${file.name}</strong><br>
        <small>Size: ${fileSize} | Type: ${file.type}</small>
    `;
    
    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
        logMessage('❌ File too large. Max 2MB allowed.', 'error');
        input.value = '';
        document.getElementById('fileInfo').innerHTML = '<small style="color: red;">File too large. Max 2MB allowed.</small>';
        document.getElementById('filePreview').style.display = 'none';
        return;
    }
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        logMessage('❌ Invalid file type. Only JPG, PNG, GIF, WebP allowed.', 'error');
        input.value = '';
        document.getElementById('fileInfo').innerHTML = '<small style="color: red;">Invalid file type. Only JPG, PNG, GIF, WebP allowed.</small>';
        document.getElementById('filePreview').style.display = 'none';
        return;
    }
    
    // Show loading state
    document.getElementById('fileInfo').innerHTML += '<br><small style="color: blue;">Loading preview...</small>';
    
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('previewImg').src = e.target.result;
        document.getElementById('filePreview').style.display = 'block';
        
        // Update file info with success
        const fileSize = (file.size / 1024).toFixed(2) + ' KB';
        document.getElementById('fileInfo').innerHTML = `
            <strong>📎 ${file.name}</strong><br>
            <small>Size: ${fileSize} | Type: ${file.type}</small><br>
            <small style="color: green;">✅ Preview loaded successfully</small>
        `;
        
        logMessage('📎 File preview loaded', 'info');
    };
    
    reader.onerror = function() {
        logMessage('❌ Failed to read file', 'error');
        document.getElementById('fileInfo').innerHTML += '<br><small style="color: red;">❌ Failed to load preview</small>';
    };
    
    reader.readAsDataURL(file);
}

function clearFile() {
    document.getElementById('postAttachment').value = '';
    document.getElementById('filePreview').style.display = 'none';
    document.getElementById('previewImg').src = '';
    document.getElementById('fileInfo').innerHTML = '<small>Select an image to preview</small>';
}

// Auto-save functionality
function setupAutoSave() {
    const formInputs = ['postTitle', 'postBody', 'postTags'];
    
    formInputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', () => {
                clearTimeout(autoSaveTimer);
                autoSaveTimer = setTimeout(saveDraft, 1000);
            });
        }
    });
}

function saveDraft() {
    const draft = {
        title: document.getElementById('postTitle')?.value || '',
        body: document.getElementById('postBody')?.value || '',
        tags: document.getElementById('postTags')?.value || '',
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('postDraft', JSON.stringify(draft));
    
    const draftTime = new Date().toLocaleTimeString();
    document.getElementById('draftTime').textContent = draftTime;
    updateSaveIndicator('saved');
    
    logMessage('💾 Draft auto-saved', 'info');
}

function loadDraft() {
    const draft = localStorage.getItem('postDraft');
    if (!draft) return;
    
    const data = JSON.parse(draft);
    
    if (document.getElementById('postTitle')) document.getElementById('postTitle').value = data.title || '';
    if (document.getElementById('postBody')) document.getElementById('postBody').value = data.body || '';
    if (document.getElementById('postTags')) document.getElementById('postTags').value = data.tags || '';
    
    const draftTime = new Date(data.timestamp).toLocaleTimeString();
    document.getElementById('draftTime').textContent = draftTime;
    
    logMessage('📂 Draft loaded', 'info');
}

function updateSaveIndicator(status) {
    const dot = document.getElementById('statusDot');
    const text = document.getElementById('statusText');
    
    dot.className = 'status-dot ' + status;
    text.textContent = status === 'saved' ? 'Saved' : 'Saving...';
    
    if (status === 'saved') {
        setTimeout(() => {
            dot.className = 'status-dot';
            text.textContent = 'Ready';
        }, 2000);
    }
}

// Tag suggestions
function setupTagSuggestions() {
    const commonTags = ['javascript', 'api', 'tutorial', 'react', 'nodejs', 'css', 'html', 'fetch', 'crud', 'json'];
    const tagsInput = document.getElementById('postTags');
    const suggestionsDiv = document.getElementById('tagSuggestions');
    
    if (!tagsInput || !suggestionsDiv) return;
    
    tagsInput.addEventListener('input', function() {
        const value = this.value.toLowerCase();
        const lastTag = value.split(',').pop().trim();
        
        if (lastTag.length < 2) {
            suggestionsDiv.innerHTML = '';
            return;
        }
        
        const matches = commonTags.filter(tag => tag.includes(lastTag));
        
        if (matches.length > 0) {
            suggestionsDiv.innerHTML = matches.map(tag => 
                `<span class="tag-suggestion" onclick="addTag('${tag}')">${tag}</span>`
            ).join('');
        } else {
            suggestionsDiv.innerHTML = '';
        }
    });
}

function addTag(tag) {
    const tagsInput = document.getElementById('postTags');
    const currentTags = tagsInput.value.split(',').slice(0, -1);
    currentTags.push(tag);
    tagsInput.value = currentTags.join(', ') + ', ';
    document.getElementById('tagSuggestions').innerHTML = '';
    tagsInput.focus();
}

// Stats tracking
function updateStats(type) {
    switch(type) {
        case 'post':
            stats.posts++;
            break;
        case 'user':
            stats.users++;
            break;
        case 'comment':
            stats.comments++;
            break;
    }
    updateStatsDisplay();
}

function updateStatsDisplay() {
    document.getElementById('postCount').textContent = stats.posts;
    document.getElementById('userCount').textContent = stats.users;
    document.getElementById('commentCount').textContent = stats.comments;
}

// Search and filter functionality
function filterResults() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterType = document.getElementById('filterType').value;
    const resultsContainer = document.getElementById('results');
    
    if (!resultsContainer) return;
    
    const results = resultsContainer.querySelectorAll('.result-item');
    
    results.forEach(result => {
        const text = result.textContent.toLowerCase();
        const method = result.dataset.method || '';
        
        const matchesSearch = !searchTerm || text.includes(searchTerm);
        const matchesFilter = filterType === 'all' || method === filterType;
        
        result.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
    });
}

// Export results
function exportResults() {
    const results = document.getElementById('results').innerHTML;
    const blob = new Blob([results], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-results-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    logMessage('📥 Results exported successfully', 'success');
}

// Batch operations
async function runBatchTest() {
    logMessage('🧪 Starting comprehensive API test...', 'info');
    
    try {
        // Test POST
        await testPostOperation();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Test GET
        await testGetOperation();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Test PUT
        await testPutOperation();
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Test DELETE
        await testDeleteOperation();
        
        logMessage('✅ All API tests completed successfully!', 'success');
    } catch (error) {
        logMessage(`❌ Batch test failed: ${error.message}`, 'error');
    }
}

async function testPostOperation() {
    const response = await fetch(`${API_BASE}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: 'Batch Test Post',
            body: 'This is a test post from batch operations',
            userId: 1
        })
    });
    
    if (!response.ok) throw new Error(`POST failed: ${response.status}`);
    const result = await response.json();
    logMessage('✅ POST test successful', 'success');
    return result;
}

async function testGetOperation() {
    const response = await fetch(`${API_BASE}/posts/1`);
    if (!response.ok) throw new Error(`GET failed: ${response.status}`);
    const result = await response.json();
    logMessage('✅ GET test successful', 'success');
    return result;
}

async function testPutOperation() {
    const response = await fetch(`${API_BASE}/posts/1`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: 1,
            title: 'Updated Batch Test Post',
            body: 'This post was updated via batch operations',
            userId: 1
        })
    });
    
    if (!response.ok) throw new Error(`PUT failed: ${response.status}`);
    const result = await response.json();
    logMessage('✅ PUT test successful', 'success');
    return result;
}

async function testDeleteOperation() {
    const response = await fetch(`${API_BASE}/posts/1`, {
        method: 'DELETE'
    });
    
    if (!response.ok) throw new Error(`DELETE failed: ${response.status}`);
    logMessage('✅ DELETE test successful', 'success');
    return true;
}

function clearAllData() {
    if (confirm('⚠️ This will clear all results, stats, and drafts. Are you sure?')) {
        clearResults();
        stats = { posts: 0, users: 0, comments: 0 };
        updateStatsDisplay();
        localStorage.removeItem('postDraft');
        document.getElementById('draftTime').textContent = 'Never';
        logMessage('🗑️ All data cleared', 'info');
    }
}

// Tab Management
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.dataset.tab;

            // Remove active class from all tabs and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked tab and corresponding content
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Form Initialization
function initializeForms() {
    // Post Form
    document.getElementById('postForm').addEventListener('submit', handleCreatePost);

    // User Form
    document.getElementById('userForm').addEventListener('submit', handleCreateUser);

    // Comment Form
    document.getElementById('commentForm').addEventListener('submit', handleCreateComment);

    // Update Form
    document.getElementById('updateForm').addEventListener('submit', handleUpdatePost);
}

// DISCOVERY CHALLENGE 1: POST Request Implementation
// Research Question: How do you send data TO an API instead of just getting data?
// Goal: Master HTTP POST requests and data creation

async function handleCreatePost(event) {
    event.preventDefault();

    const button = event.target.querySelector('button[type="submit"]');
    setLoadingState(button, true);

    // ENHANCED FORM DATA EXTRACTION - Advanced fields
    const postData = {
        title: document.getElementById('postTitle').value,
        body: document.getElementById('postBody').value,
        userId: parseInt(document.getElementById('postUserId').value),
        tags: document.getElementById('postTags')?.value || '',
        category: document.getElementById('postCategory')?.value || '',
        mood: document.getElementById('postMood')?.value || '',
        priority: document.getElementById('postPriority')?.checked || false,
        timestamp: new Date().toISOString()
    };

    // TODO 2: Add Form Data Validation (Medium - 45 min) ⚠️
    // STUDENT: Implement client-side validation before sending to API
    // Success Criteria:
    // - Check if title is empty or less than 3 characters
    // - Check if body is empty or less than 10 characters
    // - Check if userId is a valid number (not NaN)
    // - If validation fails: call logMessage() with error and return early
    // - Use setLoadingState(button, false) before returning
    // Hint: Use .trim() to remove whitespace before checking length
    //
    // YOUR CODE HERE:
    if (!postData.title.trim() || postData.title.trim().length < 3) {
        logMessage('❌ Title must be at least 3 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    if (!postData.body.trim() || postData.body.trim().length < 10) {
        logMessage('❌ Body must be at least 10 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    if (isNaN(postData.userId) || postData.userId < 1) {
        logMessage('❌ User ID must be a valid positive number', 'error');
        setLoadingState(button, false);
        return;
    }

    // Advanced validation for new fields
    if (postData.tags && postData.tags.split(',').length > 10) {
        logMessage('❌ Maximum 10 tags allowed', 'error');
        setLoadingState(button, false);
        return;
    }

    // Handle file upload
    const fileInput = document.getElementById('postAttachment');
    if (fileInput?.files[0]) {
        try {
            postData.attachment = await handleFileUpload(fileInput.files[0]);
            logMessage('📎 File attached successfully', 'info');
        } catch (error) {
            logMessage(`❌ File upload error: ${error.message}`, 'error');
            setLoadingState(button, false);
            return;
        }
    }

    try {
        logMessage(`🚀 Creating new post: "${postData.title}"`, 'request');

        // TODO 1: Implement Basic POST Request (Easy - 30 min) ⚠️
        // STUDENT: Complete the POST request implementation to create a new post
        // Success Criteria:
        // - Use fetch() with method: 'POST'
        // - Add headers: { 'Content-Type': 'application/json' }
        // - Add body: JSON.stringify(postData)
        // - Check response.ok and throw error if not ok
        // - Parse the response with await response.json()
        // - Store result in a variable to display below
        // Hint: Follow the pattern from handleCreateUser() function (lines 143-155)
        //
        // Research Questions:
        // 1. How is a POST request different from a GET request?
        // 2. What is the 'Content-Type' header and why is it needed?
        // 3. Why do you need JSON.stringify() for the body?
        //
        // YOUR CODE HERE:
        const response = await fetch(`${API_BASE}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(postData)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        console.log('✅ POST request completed successfully!');
        console.log('� Data sent to API:', postData);
        console.log('� Response from API:', result);

        logMessage(`✅ Post created successfully (ID: ${result.id})`, 'response');
        displayResult('POST', '/posts', result, 'Post created successfully!');
        
        // Update stats
        updateStats('post');
        
        // Get attachment data from form and include it
        const fileInput = document.getElementById('postAttachment');
        const attachmentData = fileInput?.files[0] ? await handleFileUpload(fileInput.files[0]) : null;
        
        // Create enhanced result with attachment
        const enhancedResult = {
            ...result,
            attachment: attachmentData
        };
        
        // Save enhanced result with attachment
        saveCreatedPost(enhancedResult);
        
        // Clear form and file preview
        document.getElementById('postForm').reset();
        clearFile();

    } catch (error) {
        let userMessage = error.message;

        if (error.message.includes('HTTP')) {
            const statusCode = parseInt(error.message.match(/\d+/)?.[0]);
            switch(statusCode) {
                case 400:
                    userMessage = 'Invalid data format. Check your input.';
                    break;
                case 401:
                    userMessage = 'Authentication required.';
                    break;
                case 403:
                    userMessage = 'You don\'t have permission to create posts.';
                    break;
                case 404:
                    userMessage = 'API endpoint not found.';
                    break;
                case 500:
                    userMessage = 'Server error. Try again later.';
                    break;
            }
        }

        logMessage(`❌ Error creating post: ${userMessage}`, 'error');
        displayResult('POST', '/posts', { error: userMessage }, 'Failed to create post');
    } finally {
        setLoadingState(button, false);
    }
}

// Enhanced User Creation with Validation
async function handleCreateUser(event) {
    event.preventDefault();

    const button = event.target.querySelector('button[type="submit"]');
    setLoadingState(button, true);

    const userData = {
        name: document.getElementById('userName').value,
        username: document.getElementById('userUsername').value,
        email: document.getElementById('userEmail').value,
        phone: document.getElementById('userPhone').value || '',
        website: document.getElementById('userWebsite').value || ''
    };

    // Enhanced validation
    if (!userData.name.trim() || userData.name.trim().length < 2) {
        logMessage('❌ Name must be at least 2 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    if (!userData.username.trim() || userData.username.trim().length < 3) {
        logMessage('❌ Username must be at least 3 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
        logMessage('❌ Please enter a valid email address', 'error');
        setLoadingState(button, false);
        return;
    }

    try {
        logMessage(`👤 Creating new user: "${userData.name}"`, 'request');

        const response = await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        logMessage(`✅ User created successfully (ID: ${result.id})`, 'response');
        displayResult('POST', '/users', result, 'User created successfully!');
        
        // Update stats
        updateStats('user');

        // Clear form
        document.getElementById('userForm').reset();

    } catch (error) {
        logMessage(`❌ Error creating user: ${error.message}`, 'error');
        displayResult('POST', '/users', { error: error.message }, 'Failed to create user');
    } finally {
        setLoadingState(button, false);
    }
}

// Enhanced Comment Creation with Validation
async function handleCreateComment(event) {
    event.preventDefault();

    const button = event.target.querySelector('button[type="submit"]');
    setLoadingState(button, true);

    const commentData = {
        postId: parseInt(document.getElementById('commentPostId').value),
        name: document.getElementById('commentName').value,
        email: document.getElementById('commentEmail').value,
        body: document.getElementById('commentBody').value
    };

    // Enhanced validation
    if (isNaN(commentData.postId) || commentData.postId < 1 || commentData.postId > 100) {
        logMessage('❌ Post ID must be between 1 and 100', 'error');
        setLoadingState(button, false);
        return;
    }

    if (!commentData.name.trim() || commentData.name.trim().length < 2) {
        logMessage('❌ Name must be at least 2 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(commentData.email)) {
        logMessage('❌ Please enter a valid email address', 'error');
        setLoadingState(button, false);
        return;
    }

    if (!commentData.body.trim() || commentData.body.trim().length < 10) {
        logMessage('❌ Comment must be at least 10 characters', 'error');
        setLoadingState(button, false);
        return;
    }

    try {
        logMessage(`💬 Adding comment to post ${commentData.postId}`, 'request');

        const response = await fetch(`${API_BASE}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(commentData)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        logMessage(`✅ Comment added successfully (ID: ${result.id})`, 'response');
        displayResult('POST', '/comments', result, 'Comment added successfully!');
        
        // Update stats
        updateStats('comment');

        // Clear form
        document.getElementById('commentForm').reset();

    } catch (error) {
        logMessage(`❌ Error adding comment: ${error.message}`, 'error');
        displayResult('POST', '/comments', { error: error.message }, 'Failed to add comment');
    } finally {
        setLoadingState(button, false);
    }
}

// Load Post for Update
async function loadPostForUpdate() {
    const postId = document.getElementById('updateId').value;

    try {
        logMessage(`📖 Loading post ${postId} for update`, 'request');

        const response = await fetch(`${API_BASE}/posts/${postId}`);

        if (!response.ok) {
            throw new Error(`Post ${postId} not found`);
        }

        const post = await response.json();

        // Fill the update form
        document.getElementById('updateTitle').value = post.title;
        document.getElementById('updateBody').value = post.body;

        logMessage(`✅ Post ${postId} loaded for editing`, 'response');

    } catch (error) {
        logMessage(`❌ Error loading post: ${error.message}`, 'error');
        alert(`Could not load post ${postId}: ${error.message}`);
    }
}

// Update Post Handler
async function handleUpdatePost(event) {
    event.preventDefault();

    const button = event.target.querySelector('button[type="submit"]');
    setLoadingState(button, true);

    const postId = document.getElementById('updateId').value;
    const updateData = {
        id: parseInt(postId),
        title: document.getElementById('updateTitle').value,
        body: document.getElementById('updateBody').value,
        userId: 1 // JSONPlaceholder requirement
    };

    try {
        logMessage(`✏️ Updating post ${postId}`, 'request');

        // CONCEPT: HTTP PUT vs POST
        // LEARNING: PUT is for updating existing resources, POST is for creating new ones
        // RESEARCH: What's the difference between PUT and PATCH methods?
        // DEBUGGING TIP: PUT typically requires the complete resource data
        // WATCH OUT: Some APIs use PATCH for partial updates instead of PUT
        const response = await fetch(`${API_BASE}/posts/${postId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData)
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        logMessage(`✅ Post ${postId} updated successfully`, 'response');
        displayResult('PUT', `/posts/${postId}`, result, 'Post updated successfully!');

    } catch (error) {
        logMessage(`❌ Error updating post: ${error.message}`, 'error');
        displayResult('PUT', `/posts/${postId}`, { error: error.message }, 'Failed to update post');
    } finally {
        setLoadingState(button, false);
    }
}

// Enhanced Delete Post Function
async function deletePost() {
    const postId = document.getElementById('deleteId').value;
    const button = document.querySelector('#manage .btn-danger');

    // Enhanced validation
    if (!postId || isNaN(parseInt(postId)) || parseInt(postId) < 1 || parseInt(postId) > 100) {
        logMessage('❌ Please enter a valid post ID (1-100)', 'error');
        return;
    }

    if (!confirm(`⚠️ Are you sure you want to delete post ${postId}? This action cannot be undone.`)) {
        return;
    }

    setLoadingState(button, true);

    try {
        logMessage(`🗑️ Deleting post ${postId}`, 'request');

        const response = await fetch(`${API_BASE}/posts/${postId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        logMessage(`✅ Post ${postId} deleted successfully`, 'response');
        displayResult('DELETE', `/posts/${postId}`, { deleted: true, id: postId }, 'Post deleted successfully!');
        
        // Clear the delete input
        document.getElementById('deleteId').value = '';

    } catch (error) {
        logMessage(`❌ Error deleting post: ${error.message}`, 'error');
        displayResult('DELETE', `/posts/${postId}`, { error: error.message }, 'Failed to delete post');
    } finally {
        setLoadingState(button, false);
    }
}

// Add User Deletion Function
async function deleteUser() {
    const userId = prompt('Enter User ID to delete (1-10):');
    
    if (!userId || isNaN(parseInt(userId)) || parseInt(userId) < 1 || parseInt(userId) > 10) {
        logMessage('❌ Please enter a valid user ID (1-10)', 'error');
        return;
    }

    if (!confirm(`⚠️ Are you sure you want to delete user ${userId}? This action cannot be undone.`)) {
        return;
    }

    try {
        logMessage(`🗑️ Deleting user ${userId}`, 'request');

        const response = await fetch(`${API_BASE}/users/${userId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        logMessage(`✅ User ${userId} deleted successfully`, 'response');
        displayResult('DELETE', `/users/${userId}`, { deleted: true, id: userId }, 'User deleted successfully!');

    } catch (error) {
        logMessage(`❌ Error deleting user: ${error.message}`, 'error');
        displayResult('DELETE', `/users/${userId}`, { error: error.message }, 'Failed to delete user');
    }
}

// Add Comment Deletion Function
async function deleteComment() {
    const commentId = prompt('Enter Comment ID to delete (501-600):');
    
    if (!commentId || isNaN(parseInt(commentId)) || parseInt(commentId) < 501 || parseInt(commentId) > 600) {
        logMessage('❌ Please enter a valid comment ID (501-600)', 'error');
        return;
    }

    if (!confirm(`⚠️ Are you sure you want to delete comment ${commentId}? This action cannot be undone.`)) {
        return;
    }

    try {
        logMessage(`🗑️ Deleting comment ${commentId}`, 'request');

        const response = await fetch(`${API_BASE}/comments/${commentId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        logMessage(`✅ Comment ${commentId} deleted successfully`, 'response');
        displayResult('DELETE', `/comments/${commentId}`, { deleted: true, id: commentId }, 'Comment deleted successfully!');

    } catch (error) {
        logMessage(`❌ Error deleting comment: ${error.message}`, 'error');
        displayResult('DELETE', `/comments/${commentId}`, { error: error.message }, 'Failed to delete comment');
    }
}

// Post Management Functions
function saveCreatedPost(post) {
    // Add timestamp and metadata
    const postWithMeta = {
        ...post,
        createdAt: new Date().toISOString(),
        type: 'POST',
        id: post.id || Date.now()
    };
    
    createdPosts.unshift(postWithMeta); // Add to beginning
    
    // Keep only last 20 posts
    if (createdPosts.length > 20) {
        createdPosts = createdPosts.slice(0, 20);
    }
    
    // Save to localStorage
    localStorage.setItem('createdPosts', JSON.stringify(createdPosts));
    
    // Update display
    updateCreatedPostsDisplay();
    
    logMessage(`💾 Post saved to local storage`, 'info');
}

function loadCreatedPosts() {
    const saved = localStorage.getItem('createdPosts');
    if (saved) {
        createdPosts = JSON.parse(saved);
        updateCreatedPostsDisplay();
    }
}

function updateCreatedPostsDisplay() {
    const container = document.getElementById('createdPostsList');
    if (!container) return;
    
    if (createdPosts.length === 0) {
        container.innerHTML = '<p class="placeholder">No posts created yet</p>';
        return;
    }
    
    const postsHtml = createdPosts.map(post => `
        <div class="post-item" data-id="${post.id}">
            <div class="post-header">
                <strong>${escapeHtml(post.title || 'Untitled')}</strong>
                <span class="post-type">${post.type}</span>
            </div>
            <div class="post-content">${escapeHtml(post.body || '').substring(0, 100)}${post.body && post.body.length > 100 ? '...' : ''}</div>
            <div class="post-meta">
                <small>ID: ${post.id} | ${formatDate(post.createdAt)}</small>
            </div>
            <div class="post-actions">
                <button onclick="viewPostDetails(${post.id})" class="btn btn-small">👁️ View</button>
                <button onclick="deleteCreatedPost(${post.id})" class="btn btn-small btn-danger">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = postsHtml;
}

function searchPosts() {
    const searchTerm = prompt('Search posts by title or content:').toLowerCase().trim();
    if (!searchTerm) return;
    
    const filteredPosts = createdPosts.filter(post => 
        (post.title && post.title.toLowerCase().includes(searchTerm)) ||
        (post.body && post.body.toLowerCase().includes(searchTerm))
    );
    
    if (filteredPosts.length === 0) {
        logMessage('🔍 No posts found matching your search', 'info');
        return;
    }
    
    logMessage(`🔍 Found ${filteredPosts.length} post(s) matching "${searchTerm}"`, 'success');
    
    // Display search results
    const container = document.getElementById('createdPostsList');
    const originalPosts = [...createdPosts];
    createdPosts = filteredPosts;
    updateCreatedPostsDisplay();
    
    // Show "Back to all posts" button
    container.innerHTML += `
        <button onclick="showAllPosts()" class="btn btn-secondary" style="margin-top: 10px; width: 100%;">
            🔙 Back to All Posts (${originalPosts.length})
        </button>
    `;
}

function showAllPosts() {
    createdPosts = JSON.parse(localStorage.getItem('createdPosts') || '[]');
    updateCreatedPostsDisplay();
    logMessage('📝 Showing all created posts', 'info');
}

function viewPostDetails(postId) {
    const post = createdPosts.find(p => p.id == postId);
    if (!post) return;
    
    alert(`📝 Post Details:\n\nTitle: ${post.title}\nContent: ${post.body}\nCreated: ${formatDate(post.createdAt)}\nID: ${post.id}`);
}

function deleteCreatedPost(postId) {
    if (!confirm('⚠️ Delete this post from your created posts list?')) return;
    
    createdPosts = createdPosts.filter(p => p.id != postId);
    localStorage.setItem('createdPosts', JSON.stringify(createdPosts));
    updateCreatedPostsDisplay();
    logMessage(`🗑️ Post ${postId} deleted from local storage`, 'info');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}

// Utility function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Open image in new tab function
function openImageInNewTab(imageSrc, imageName) {
    try {
        // Create a temporary link element
        const link = document.createElement('a');
        link.href = imageSrc;
        link.target = '_blank';
        link.download = imageName;
        
        // Add to DOM, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        logMessage(`🖼️ Opening image: ${imageName}`, 'info');
    } catch (error) {
        logMessage(`❌ Failed to open image: ${error.message}`, 'error');
    }
}

// User Profile Functions
function loadUserProfile() {
    const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
    
    if (document.getElementById('userAvatar')) {
        document.getElementById('userAvatar').src = profile.avatar || '';
        document.getElementById('profileName').value = profile.name || '';
        document.getElementById('profileBio').value = profile.bio || '';
        document.getElementById('profileLocation').value = profile.location || '';
        document.getElementById('profileWebsite').value = profile.website || '';
        document.getElementById('profileSkills').value = profile.skills || '';
        document.getElementById('profileStatus').value = profile.status || 'available';
    }
}

function saveUserProfile() {
    const profile = {
        avatar: document.getElementById('userAvatar')?.src || '',
        name: document.getElementById('profileName')?.value || '',
        bio: document.getElementById('profileBio')?.value || '',
        location: document.getElementById('profileLocation')?.value || '',
        website: document.getElementById('profileWebsite')?.value || '',
        skills: document.getElementById('profileSkills')?.value || '',
        status: document.getElementById('profileStatus')?.value || 'available',
        updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('userProfile', JSON.stringify(profile));
    logMessage('💾 Profile saved successfully', 'success');
}

function updateAvatar(input) {
    const file = input.files[0];
    if (!file) return;
    
    // Validate file
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        logMessage('❌ Invalid file type. Only JPG, PNG, GIF, WebP allowed.', 'error');
        return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
        logMessage('❌ File too large. Max 2MB allowed.', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarSrc = e.target.result;
        document.getElementById('userAvatar').src = avatarSrc;
        
        // Save to profile
        const profile = JSON.parse(localStorage.getItem('userProfile') || '{}');
        profile.avatar = avatarSrc;
        profile.updatedAt = new Date().toISOString();
        localStorage.setItem('userProfile', JSON.stringify(profile));
        
        logMessage('📷 Profile picture updated', 'info');
    };
    
    reader.readAsDataURL(file);
}

function resetProfile() {
    if (confirm('⚠️ Reset profile to default values?')) {
        localStorage.removeItem('userProfile');
        
        // Reset form fields
        document.getElementById('userAvatar').src = '';
        document.getElementById('profileName').value = '';
        document.getElementById('profileBio').value = '';
        document.getElementById('profileLocation').value = '';
        document.getElementById('profileWebsite').value = '';
        document.getElementById('profileSkills').value = '';
        document.getElementById('profileStatus').value = 'available';
        
        logMessage('🔄 Profile reset to defaults', 'info');
    }
}

// Example Data Functions
function fillExample(type) {
    switch(type) {
        case 'pokemon':
            document.getElementById('postTitle').value = 'My Epic Pokemon Team Battle';
            document.getElementById('postBody').value = 'Just had an amazing battle with my team of Pikachu, Charmander, and Squirtle! Pikachu\'s speed really made the difference. The strategy of balancing offense and defense from different types worked perfectly. Can\'t wait for the next gym challenge!';
            break;
        case 'recipe':
            document.getElementById('postTitle').value = 'Perfect Chocolate Chip Cookies Recipe';
            document.getElementById('postBody').value = 'Finally perfected my chocolate chip cookie recipe! The secret is browning the butter first and using a mix of brown and white sugar. Bake at 350°F for exactly 12 minutes. The cookies come out crispy on the edges but soft in the middle - absolute perfection!';
            break;
        case 'travel':
            document.getElementById('postTitle').value = 'Amazing Weekend in Tokyo';
            document.getElementById('postBody').value = 'Just got back from an incredible weekend in Tokyo! Visited the Senso-ji Temple, tried authentic ramen in Shibuya, and watched the sunrise from Tokyo Skytree. The cherry blossoms were in full bloom - absolutely magical. Already planning my next trip back!';
            break;
    }
}

// UI Helper Functions
function setLoadingState(button, loading) {
    const textSpan = button.querySelector('.btn-text');
    const loaderSpan = button.querySelector('.btn-loader');

    if (loading) {
        textSpan.style.display = 'none';
        loaderSpan.style.display = 'inline';
        button.disabled = true;
        button.classList.add('loading');
    } else {
        textSpan.style.display = 'inline';
        loaderSpan.style.display = 'none';
        button.disabled = false;
        button.classList.remove('loading');
    }
}

function displayResult(method, endpoint, data, message) {
    const resultsDiv = document.getElementById('results');
    const placeholder = resultsDiv.querySelector('.placeholder');

    if (placeholder) {
        placeholder.remove();
    }

    const resultItem = document.createElement('div');
    resultItem.className = `result-item ${data.error ? 'error' : ''}`;

    const timestamp = new Date().toLocaleTimeString();

    // Build result content with potential image display
    let resultContent = '<div class="result-header">' +
        '<div>' +
            '<span class="result-method ' + method + '">' + method + '</span>' +
            '<strong>' + message + '</strong>' +
        '</div>' +
        '<span class="result-time">' + timestamp + '</span>' +
        '</div>' +
        '<div class="result-data">' + JSON.stringify(data, null, 2) + '</div>';

    // Add image display if attachment exists
    if (data.attachment && data.attachment.data) {
        resultContent += '<div class="result-image">' +
            '<img src="' + data.attachment.data + '" alt="' + (data.attachment.name || 'Uploaded image') + '" ' +
                     'style="max-width: 300px; max-height: 200px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.15); margin-top: 10px; cursor: pointer;" ' +
                     'onclick="openImageInNewTab(\'' + data.attachment.data + '\', \'' + (data.attachment.name || 'Image') + '\')" ' +
                     'title="Click to view full size">' +
                '<div class="image-info">' +
                    '<small><strong>📎 ' + (data.attachment.name || 'Unknown') + '</strong></small><br>' +
                    '<small>Size: ' + (data.attachment.size ? (data.attachment.size / 1024).toFixed(2) + ' KB' : 'Unknown') + '</small><br>' +
                    '<small style="color: #667eea; cursor: pointer;" onclick="openImageInNewTab(\'' + data.attachment.data + '\', \'' + (data.attachment.name || 'Image') + '\')">🔍 Click to view full size</small>' +
                '</div>' +
            '</div>';
    }

    resultItem.innerHTML = resultContent;

    resultsDiv.insertBefore(resultItem, resultsDiv.firstChild);

    // Keep only last 10 results
    const results = resultsDiv.querySelectorAll('.result-item');
    if (results.length > 10) {
        results[results.length - 1].remove();
    }
}

function logMessage(message, type = 'info') {
    const logDiv = document.getElementById('networkLog');
    const placeholder = logDiv.querySelector('.placeholder');

    if (placeholder) {
        placeholder.remove();
    }

    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;

    const timestamp = new Date().toLocaleTimeString();
    logEntry.textContent = `[${timestamp}] ${message}`;

    logDiv.insertBefore(logEntry, logDiv.firstChild);

    // Keep only last 20 log entries
    const entries = logDiv.querySelectorAll('.log-entry');
    if (entries.length > 20) {
        entries[entries.length - 1].remove();
    }
}

function clearResults() {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '<p class="placeholder">Results will appear here when you perform operations...</p>';

    const logDiv = document.getElementById('networkLog');
    logDiv.innerHTML = '<p class="placeholder">Network requests will be logged here...</p>';
}

// TODO 4: Implement File Upload Simulation (Hard - 60 min) 🚀
// STUDENT: Add file upload handling to the post creation form
// This is an EXTENSION challenge for advanced students
// Success Criteria:
// - Add a new function handleFileUpload() that accepts a File object
// - Convert file to base64 using FileReader API
// - Add the base64 string to postData as 'attachment' property
// - Display file name and size in the UI before upload
// - Show upload progress indicator (simulated)
// - Handle file size validation (max 1MB for this demo)
// - Handle file type validation (only images: .jpg, .png, .gif)
//
// Implementation Guide:
// 1. Create handleFileUpload function:
//    async function handleFileUpload(file) {
//        // Validate file size
//        if (file.size > 1024 * 1024) {
//            throw new Error('File too large. Max 1MB allowed.');
//        }
//
//        // Validate file type
//        const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
//        if (!validTypes.includes(file.type)) {
//            throw new Error('Invalid file type. Only JPG, PNG, GIF allowed.');
//        }
//
//        // Convert to base64
//        return new Promise((resolve, reject) => {
//            const reader = new FileReader();
//            reader.onload = () => resolve(reader.result);
//            reader.onerror = reject;
//            reader.readAsDataURL(file);
//        });
//    }
//
// 2. Add file input to the post form (in index.html):
//    <input type="file" id="postAttachment" accept="image/*">
//
// 3. Modify handleCreatePost to include file data:
//    const fileInput = document.getElementById('postAttachment');
//    if (fileInput?.files[0]) {
//        try {
//            postData.attachment = await handleFileUpload(fileInput.files[0]);
//            logMessage('📎 File attached successfully', 'info');
//        } catch (error) {
//            logMessage(`❌ File upload error: ${error.message}`, 'error');
//            return;
//        }
//    }
//
// Note: JSONPlaceholder won't actually store files, but this demonstrates
// the client-side implementation pattern for file uploads
// YOUR CODE HERE (Add implementation below)

// File Upload Handler - Advanced implementation
async function handleFileUpload(file) {
    // Validate file size (2MB max)
    if (file.size > 2 * 1024 * 1024) {
        throw new Error('File too large. Max 2MB allowed.');
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        throw new Error('Invalid file type. Only JPG, PNG, GIF, WebP allowed.');
    }

    // Convert to base64
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({
            name: file.name,
            type: file.type,
            size: file.size,
            data: reader.result
        });
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Utility function for testing multiple operations
async function testAllOperations() {
    console.log('🧪 Running comprehensive CRUD test...');

    try {
        // Test POST
        console.log('Testing POST...');
        const postResponse = await fetch(`${API_BASE}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: 'Test Post',
                body: 'This is a test post',
                userId: 1
            })
        });
        const newPost = await postResponse.json();
        console.log('✅ POST successful:', newPost);

        // Test PUT
        console.log('Testing PUT...');
        const putResponse = await fetch(`${API_BASE}/posts/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: 1,
                title: 'Updated Test Post',
                body: 'This post has been updated',
                userId: 1
            })
        });
        const updatedPost = await putResponse.json();
        console.log('✅ PUT successful:', updatedPost);

        // Test DELETE
        console.log('Testing DELETE...');
        const deleteResponse = await fetch(`${API_BASE}/posts/1`, {
            method: 'DELETE'
        });
        console.log('✅ DELETE successful:', deleteResponse.ok);

        console.log('🎉 All CRUD operations working!');

    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

// TODO 5: Multi-Step Form Workflow (Hard - 90 min) 🚀
// STUDENT: Implement a wizard-style multi-step post creation flow
// This is an EXTENSION challenge for advanced students
// Success Criteria:
// - Create a 3-step form wizard:
//   Step 1: Basic Info (title, userId)
//   Step 2: Content (body text, optional formatting)
//   Step 3: Review & Submit (show preview, allow edits)
// - Add navigation buttons (Next, Previous, Submit)
// - Validate each step before allowing progression
// - Store form data in memory across steps
// - Show progress indicator (Step 1 of 3, Step 2 of 3, etc.)
// - Allow going back to edit previous steps
// - Only submit to API on final step
//
// Implementation Strategy:
//
// 1. Create state management object:
//    const formWizard = {
//        currentStep: 1,
//        totalSteps: 3,
//        formData: {
//            title: '',
//            userId: 1,
//            body: ''
//        },
//
//        nextStep() {
//            if (this.validateStep(this.currentStep)) {
//                this.currentStep++;
//                this.updateUI();
//            }
//        },
//
//        previousStep() {
//            this.currentStep--;
//            this.updateUI();
//        },
//
//        validateStep(step) {
//            switch(step) {
//                case 1:
//                    return this.formData.title.trim().length >= 3;
//                case 2:
//                    return this.formData.body.trim().length >= 10;
//                case 3:
//                    return true; // Review step
//                default:
//                    return false;
//            }
//        },
//
//        updateUI() {
//            // Hide all steps
//            document.querySelectorAll('.form-step').forEach(step => {
//                step.classList.add('hidden');
//            });
//
//            // Show current step
//            document.getElementById(`step${this.currentStep}`).classList.remove('hidden');
//
//            // Update progress
//            document.getElementById('stepIndicator').textContent =
//                `Step ${this.currentStep} of ${this.totalSteps}`;
//
//            // Update buttons
//            document.getElementById('prevBtn').style.display =
//                this.currentStep === 1 ? 'none' : 'inline-block';
//            document.getElementById('nextBtn').style.display =
//                this.currentStep === this.totalSteps ? 'none' : 'inline-block';
//            document.getElementById('submitBtn').style.display =
//                this.currentStep === this.totalSteps ? 'inline-block' : 'none';
//        }
//    };
//
// 2. Add HTML structure (in index.html):
//    <div id="formWizard">
//        <div id="stepIndicator">Step 1 of 3</div>
//
//        <div id="step1" class="form-step">
//            <!-- Step 1 fields -->
//        </div>
//
//        <div id="step2" class="form-step hidden">
//            <!-- Step 2 fields -->
//        </div>
//
//        <div id="step3" class="form-step hidden">
//            <!-- Review/preview -->
//        </div>
//
//        <button id="prevBtn" onclick="formWizard.previousStep()">Previous</button>
//        <button id="nextBtn" onclick="formWizard.nextStep()">Next</button>
//        <button id="submitBtn" onclick="formWizard.submit()" style="display:none">Submit</button>
//    </div>
//
// 3. Benefits of multi-step forms:
//    - Reduces cognitive load for users
//    - Allows for progressive disclosure of information
//    - Better validation at each step
//    - Improved mobile experience
//    - Higher completion rates for complex forms
//
// YOUR CODE HERE (Add implementation below)

// Export for testing (uncomment if needed)
// window.testAllOperations = testAllOperations;