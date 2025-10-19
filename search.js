const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";
const urlParams = new URLSearchParams(window.location.search);
const query = urlParams.get("q");
let currentView = 'grid';

document.getElementById("searchBox").value = query;
document.getElementById("searchQuery").textContent = query;

function fetchSearchResults() {
    const videoList = document.getElementById('videoList');
    
    if (!query || !query.trim()) {
        videoList.innerHTML = "<p class='loading'>Vui lòng nhập từ khóa để tìm kiếm.</p>";
        return;
    }

    fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(query)}&maxResults=24&type=video&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            videoList.innerHTML = "";
            if (data.items && data.items.length > 0) {
                document.getElementById('videoCount').textContent = data.items.length;
                
                data.items.forEach(video => {
                    videoList.innerHTML += `
                        <div class="video-item ${currentView === 'list' ? 'list-view' : ''}" onclick="watchVideo('${video.id.videoId}')">
                            <div class="video-thumb">
                                <img src="${video.snippet.thumbnails.high.url}" alt="${video.snippet.title}" />
                            </div>
                            <div class="video-info">
                                <h3 class="video-title">${video.snippet.title}</h3>
                                <div class="video-meta">
                                    <span onclick="event.stopPropagation(); goToChannel('${video.snippet.channelId}');" style="cursor: pointer;">📺 ${video.snippet.channelTitle}</span>
                                </div>
                            </div>
                        </div>`;
                });
            } else {
                videoList.innerHTML = "<p class='loading'>Không tìm thấy kết quả nào.</p>";
                document.getElementById('videoCount').textContent = '0';
            }
        })
        .catch(error => {
            console.error("Lỗi khi tìm kiếm:", error);
            videoList.innerHTML = "<p class='loading'>Có lỗi xảy ra khi tìm kiếm. Vui lòng thử lại sau.</p>";
        });
}

function watchVideo(videoID) {
    window.location.href = `video.html?id=${videoID}`;
}

function goToChannel(channelId) {
    window.location.href = `channel.html?id=${channelId}`;
}

function searchVideos() {
    const newQuery = document.getElementById("searchBox").value;
    if (newQuery.trim()) {
        window.location.href = `search.html?q=${encodeURIComponent(newQuery)}`;
    }
}

function goHome() {
    window.location.href = "index.html";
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

fetchSearchResults();