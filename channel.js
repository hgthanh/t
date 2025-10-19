const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";
const urlParams = new URLSearchParams(window.location.search);
const channelId = urlParams.get("id");
let currentView = 'grid';
let nextPageToken = null;
let currentSortOrder = 'date';

function loadChannelInfo() {
    if (!channelId) {
        document.getElementById("videoList").innerHTML = "<p class='loading'>ID channel không hợp lệ!</p>";
        return;
    }

    // Load channel details
    fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,brandingSettings&id=${channelId}&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            if (data.items && data.items.length > 0) {
                const channel = data.items[0];
                const snippet = channel.snippet;
                const statistics = channel.statistics;

                // Update page title
                document.title = `${snippet.title} - TeraTube`;

                // Update channel header
                document.getElementById("channelName").textContent = snippet.title;
                document.getElementById("channelAvatar").src = snippet.thumbnails.high.url;
                document.getElementById("channelDescription").textContent = snippet.description || "Không có mô tả";

                // Update stats
                const subscribers = formatNumber(statistics.subscriberCount);
                const videoCount = formatNumber(statistics.videoCount);
                const viewCount = formatNumber(statistics.viewCount);

                document.getElementById("subscriberCount").textContent = `${subscribers} subscribers`;
                document.getElementById("videoCountStat").textContent = `${videoCount} videos`;
                
                document.getElementById("totalVideos").textContent = videoCount;
                document.getElementById("totalViews").textContent = viewCount;
                document.getElementById("subscriberDisplay").textContent = subscribers;
            }
        })
        .catch(error => {
            console.error("Lỗi khi tải thông tin channel:", error);
        });
}

function loadChannelVideos() {
    currentSortOrder = 'date';
    nextPageToken = null;
    
    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    fetchVideos();
}

function loadPopularVideos() {
    currentSortOrder = 'viewCount';
    nextPageToken = null;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    fetchVideos();
}

function loadRecentVideos() {
    currentSortOrder = 'date';
    nextPageToken = null;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    fetchVideos();
}

function fetchVideos(append = false) {
    const videoList = document.getElementById('videoList');
    
    if (!append) {
        videoList.innerHTML = '<div class="loading"><div class="spinner"></div>Đang tải video...</div>';
    }

    let url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${channelId}&maxResults=24&order=${currentSortOrder}&type=video&key=${API_KEY}`;
    
    if (nextPageToken) {
        url += `&pageToken=${nextPageToken}`;
    }

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (!append) {
                videoList.innerHTML = "";
            }

            if (data.items && data.items.length > 0) {
                data.items.forEach(video => {
                    const videoId = video.id.videoId;
                    
                    const videoItem = document.createElement('div');
                    videoItem.className = `video-item ${currentView === 'list' ? 'list-view' : ''}`;
                    videoItem.onclick = () => watchVideo(videoId);
                    
                    videoItem.innerHTML = `
                        <div class="video-thumb">
                            <img src="${video.snippet.thumbnails.high.url}" alt="${video.snippet.title}" />
                        </div>
                        <div class="video-info">
                            <h3 class="video-title">${video.snippet.title}</h3>
                            <div class="video-meta">
                                <span>📅 ${formatDate(video.snippet.publishedAt)}</span>
                            </div>
                        </div>
                    `;
                    
                    videoList.appendChild(videoItem);
                });

                // Handle pagination
                if (data.nextPageToken) {
                    nextPageToken = data.nextPageToken;
                    document.getElementById('loadMoreContainer').style.display = 'block';
                } else {
                    nextPageToken = null;
                    document.getElementById('loadMoreContainer').style.display = 'none';
                }
            } else {
                if (!append) {
                    videoList.innerHTML = "<p class='loading'>Channel này chưa có video nào.</p>";
                }
                document.getElementById('loadMoreContainer').style.display = 'none';
            }
        })
        .catch(error => {
            console.error("Lỗi khi tải video:", error);
            videoList.innerHTML = "<p class='loading'>Không thể tải video. Vui lòng thử lại sau.</p>";
        });
}

function loadMoreVideos() {
    if (nextPageToken) {
        fetchVideos(true);
    }
}

function formatNumber(num) {
    if (!num) return '0';
    num = parseInt(num);
    if (num >= 1000000000) {
        return (num / 1000000000).toFixed(1) + 'B';
    }
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 1) {
        return 'Hôm nay';
    } else if (diffDays < 7) {
        return `${diffDays} ngày trước`;
    } else if (diffDays < 30) {
        return `${Math.floor(diffDays / 7)} tuần trước`;
    } else if (diffDays < 365) {
        return `${Math.floor(diffDays / 30)} tháng trước`;
    } else {
        return `${Math.floor(diffDays / 365)} năm trước`;
    }
}

function watchVideo(videoID) {
    window.location.href = `video.html?id=${videoID}`;
}

function goHome() {
    window.location.href = "index.html";
}

function searchVideos() {
    const query = document.getElementById("searchBox").value;
    if (query.trim()) {
        window.location.href = `search.html?q=${encodeURIComponent(query)}`;
    }
}

function toggleView(view) {
    currentView = view;
    
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    const videoList = document.getElementById('videoList');
    if (view === 'list') {
        videoList.classList.add('list-view');
    } else {
        videoList.classList.remove('list-view');
    }

    document.querySelectorAll('.video-item').forEach(item => {
        if (view === 'list') {
            item.classList.add('list-view');
        } else {
            item.classList.remove('list-view');
        }
    });
}

document.getElementById("searchBox").addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        searchVideos();
    }
});

// Initialize
loadChannelInfo();
fetchVideos();