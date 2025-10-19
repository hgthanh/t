// Google OAuth Configuration
const CLIENT_ID = "150418439888-ur8rk3rqmpc677i693udqr07kokbkmou.apps.googleusercontent.com";
const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";
const SCOPES = "https://www.googleapis.com/auth/youtube.force-ssl";

let isSignedIn = false;
let currentUser = null;

// Load Google API
function loadGoogleAPI() {
    gapi.load('client:auth2', initClient);
}

// Initialize Google API Client
function initClient() {
    gapi.client.init({
        apiKey: API_KEY,
        clientId: CLIENT_ID,
        discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/youtube/v3/rest"],
        scope: SCOPES
    }).then(function() {
        // Listen for sign-in state changes
        gapi.auth2.getAuthInstance().isSignedIn.listen(updateSignInStatus);
        
        // Handle initial sign-in state
        updateSignInStatus(gapi.auth2.getAuthInstance().isSignedIn.get());
        
        // Setup sign-in button
        const signInBtn = document.getElementById('signInBtn');
        if (signInBtn) {
            signInBtn.onclick = handleAuthClick;
        }
    }).catch(function(error) {
        console.error("Error initializing Google API:", error);
    });
}

// Update UI based on sign-in status
function updateSignInStatus(signedIn) {
    isSignedIn = signedIn;
    const signInBtn = document.getElementById('signInBtn');
    const userAvatar = document.getElementById('userAvatar');
    const userMenu = document.getElementById('userMenu');
    
    if (signedIn) {
        currentUser = gapi.auth2.getAuthInstance().currentUser.get();
        const profile = currentUser.getBasicProfile();
        
        if (signInBtn) signInBtn.style.display = 'none';
        if (userAvatar) {
            userAvatar.src = profile.getImageUrl();
            userAvatar.style.display = 'block';
        }
        if (userMenu) userMenu.style.display = 'flex';
        
        // Store user info
        localStorage.setItem('userName', profile.getName());
        localStorage.setItem('userEmail', profile.getEmail());
        localStorage.setItem('userAvatar', profile.getImageUrl());
        
        // Show interaction buttons
        showInteractionButtons();
    } else {
        currentUser = null;
        
        if (signInBtn) signInBtn.style.display = 'flex';
        if (userAvatar) userAvatar.style.display = 'none';
        if (userMenu) userMenu.style.display = 'none';
        
        // Clear user info
        localStorage.removeItem('userName');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userAvatar');
        
        // Hide interaction buttons
        hideInteractionButtons();
    }
}

// Handle sign-in
function handleAuthClick() {
    if (isSignedIn) {
        gapi.auth2.getAuthInstance().signOut();
    } else {
        gapi.auth2.getAuthInstance().signIn();
    }
}

// Sign out
function signOut() {
    gapi.auth2.getAuthInstance().signOut();
}

// Show interaction buttons
function showInteractionButtons() {
    const likeBtn = document.getElementById('likeBtn');
    const commentSection = document.getElementById('commentSection');
    const subscribeBtn = document.getElementById('subscribeBtn');
    
    if (likeBtn) likeBtn.disabled = false;
    if (commentSection) commentSection.style.display = 'block';
    if (subscribeBtn) subscribeBtn.disabled = false;
}

// Hide interaction buttons
function hideInteractionButtons() {
    const likeBtn = document.getElementById('likeBtn');
    const commentSection = document.getElementById('commentSection');
    const subscribeBtn = document.getElementById('subscribeBtn');
    
    if (likeBtn) likeBtn.disabled = true;
    if (commentSection) commentSection.style.display = 'none';
    if (subscribeBtn) subscribeBtn.disabled = true;
}

// Like video
async function likeVideo(videoId) {
    if (!isSignedIn) {
        alert('Vui lòng đăng nhập để thích video!');
        return;
    }
    
    try {
        const response = await gapi.client.youtube.videos.rate({
            id: videoId,
            rating: 'like'
        });
        
        alert('Đã thích video!');
        updateLikeButton('liked');
    } catch (error) {
        console.error('Error liking video:', error);
        alert('Không thể thích video. Vui lòng thử lại!');
    }
}

// Dislike video
async function dislikeVideo(videoId) {
    if (!isSignedIn) {
        alert('Vui lòng đăng nhập để dislike video!');
        return;
    }
    
    try {
        const response = await gapi.client.youtube.videos.rate({
            id: videoId,
            rating: 'dislike'
        });
        
        alert('Đã dislike video!');
        updateLikeButton('disliked');
    } catch (error) {
        console.error('Error disliking video:', error);
        alert('Không thể dislike video. Vui lòng thử lại!');
    }
}

// Subscribe to channel
async function subscribeToChannel(channelId) {
    if (!isSignedIn) {
        alert('Vui lòng đăng nhập để đăng ký kênh!');
        return;
    }
    
    try {
        const response = await gapi.client.youtube.subscriptions.insert({
            part: 'snippet',
            resource: {
                snippet: {
                    resourceId: {
                        kind: 'youtube#channel',
                        channelId: channelId
                    }
                }
            }
        });
        
        alert('Đã đăng ký kênh thành công!');
        updateSubscribeButton(true);
    } catch (error) {
        console.error('Error subscribing:', error);
        alert('Không thể đăng ký kênh. Có thể bạn đã đăng ký rồi!');
    }
}

// Post comment
async function postComment(videoId, commentText) {
    if (!isSignedIn) {
        alert('Vui lòng đăng nhập để bình luận!');
        return;
    }
    
    if (!commentText.trim()) {
        alert('Vui lòng nhập nội dung bình luận!');
        return;
    }
    
    try {
        const response = await gapi.client.youtube.commentThreads.insert({
            part: 'snippet',
            resource: {
                snippet: {
                    videoId: videoId,
                    topLevelComment: {
                        snippet: {
                            textOriginal: commentText
                        }
                    }
                }
            }
        });
        
        alert('Đã đăng bình luận thành công!');
        document.getElementById('commentInput').value = '';
        loadComments(videoId);
    } catch (error) {
        console.error('Error posting comment:', error);
        alert('Không thể đăng bình luận. Video có thể đã tắt bình luận!');
    }
}

// Load comments
async function loadComments(videoId) {
    try {
        const response = await gapi.client.youtube.commentThreads.list({
            part: 'snippet',
            videoId: videoId,
            maxResults: 20,
            order: 'relevance'
        });
        
        displayComments(response.result.items);
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

// Display comments
function displayComments(comments) {
    const commentList = document.getElementById('commentList');
    if (!commentList) return;
    
    commentList.innerHTML = '';
    
    comments.forEach(comment => {
        const snippet = comment.snippet.topLevelComment.snippet;
        const commentDiv = document.createElement('div');
        commentDiv.className = 'comment-item';
        commentDiv.innerHTML = `
            <img src="${snippet.authorProfileImageUrl}" alt="${snippet.authorDisplayName}" class="comment-avatar">
            <div class="comment-content">
                <div class="comment-header">
                    <strong>${snippet.authorDisplayName}</strong>
                    <span class="comment-time">${formatDate(snippet.publishedAt)}</span>
                </div>
                <p class="comment-text">${snippet.textDisplay}</p>
                <div class="comment-actions">
                    <span>👍 ${snippet.likeCount || 0}</span>
                </div>
            </div>
        `;
        commentList.appendChild(commentDiv);
    });
}

// Update like button UI
function updateLikeButton(status) {
    const likeBtn = document.getElementById('likeBtn');
    const dislikeBtn = document.getElementById('dislikeBtn');
    
    if (status === 'liked') {
        if (likeBtn) likeBtn.style.background = '#ff0000';
        if (dislikeBtn) dislikeBtn.style.background = '#666';
    } else if (status === 'disliked') {
        if (likeBtn) likeBtn.style.background = '#666';
        if (dislikeBtn) dislikeBtn.style.background = '#ff0000';
    }
}

// Update subscribe button UI
function updateSubscribeButton(subscribed) {
    const subscribeBtn = document.getElementById('subscribeBtn');
    if (subscribeBtn) {
        if (subscribed) {
            subscribeBtn.textContent = '✓ Đã đăng ký';
            subscribeBtn.style.background = '#666';
        } else {
            subscribeBtn.textContent = '🔔 Đăng ký';
            subscribeBtn.style.background = '#ff0000';
        }
    }
}

// Format date helper
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 1) return 'Hôm nay';
    if (diffDays < 7) return `${diffDays} ngày trước`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} tuần trước`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} tháng trước`;
    return `${Math.floor(diffDays / 365)} năm trước`;
}

