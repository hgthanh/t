const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";
let currentFilter = 'popular';
let currentView = 'grid';

function fetchPopularVideos() {
    const videoList = document.getElementById('videoList');
    videoList.innerHTML = '<div class="loading"><div class="spinner"></div>Đang tải video...</div>';

    fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&chart=mostPopular&maxResults=24&regionCode=VN&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            displayVideos(data.items);
        })
        .catch(error => {
            console.error("Lỗi khi tải video:", error);
            videoList.innerHTML = "<p class='loading'>Không thể tải video. Vui lòng thử lại sau.</p>";
        });
}

function displayVideos(videos) {
    const videoList = document.getElementById('videoList');
    videoList.innerHTML = "";
    
    document.getElementById('videoCount').textContent = videos.length;

    videos.forEach(video => {
        const videoId = video.id.videoId || video.id;
        const duration = formatDuration(video.contentDetails?.duration || 'PT0S');
        
                        videoList.innerHTML += `
            <div class="video-item ${currentView === 'list' ? 'list-view' : ''}" onclick="watchVideo('${videoId}')">
                <div class="video-thumb">
                    <img src="${video.snippet.thumbnails.high.url}" alt="${video.snippet.title}" />
                    <span class="duration-badge">${duration}</span>
                </div>
                <div class="video-info">
                    <h3 class="video-title">${video.snippet.title}</h3>
                    <div class="video-meta">
                        <span onclick="event.stopPropagation(); goToChannel('${video.snippet.channelId}');" style="cursor: pointer;">📺 ${video.snippet.channelTitle}</span>
                    </div>
                </div>
            </div>`;
    });
}

function formatDuration(duration) {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');
    
    if (hours) {
        return `${hours}:${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`;
    }
    return `${minutes || '0'}:${seconds.padStart(2, '0')}`;
}

function watchVideo(videoID) {
    window.location.href = `video.html?id=${videoID}`;
}

function goToChannel(channelId) {
    window.location.href = `channel.html?id=${channelId}`;
}

function searchVideos() {
    const query = document.getElementById("searchBox").value;
    if (query.trim()) {
        window.location.href = `search.html?q=${encodeURIComponent(query)}`;
    }
}

function filterVideos(category) {
    currentFilter = category;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    const categoryMap = {
        'popular': '',
        'music': 'music',
        'gaming': 'gaming',
        'news': 'news',
        'sports': 'sports',
        'education': 'education'
    };

    const query = categoryMap[category];
    const videoList = document.getElementById('videoList');
    videoList.innerHTML = '<div class="loading"><div class="spinner"></div>Đang tải...</div>';

    if (category === 'popular') {
        fetchPopularVideos();
    } else {
        fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&maxResults=24&type=video&key=${API_KEY}`)
            .then(response => response.json())
            .then(data => {
                displayVideos(data.items);
            })
            .catch(error => {
                console.error("Lỗi:", error);
                videoList.innerHTML = "<p class='loading'>Không thể tải video.</p>";
            });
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

// Tự động tải video khi trang load
fetchPopularVideos();