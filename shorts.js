const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";

function loadShorts() {
    const shortsList = document.getElementById('shortsList');
    shortsList.innerHTML = '<div class="loading"><div class="spinner"></div>Đang tải Shorts...</div>';

    // Search for shorts (vertical videos under 60 seconds)
    fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&q=shorts&maxResults=24&type=video&videoDuration=short&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            shortsList.innerHTML = "";
            
            if (data.items && data.items.length > 0) {
                data.items.forEach(short => {
                    const shortId = short.id.videoId;
                    
                    shortsList.innerHTML += `
                        <div class="short-item" onclick="watchShort('${shortId}')">
                            <div class="short-thumb">
                                <img src="${short.snippet.thumbnails.high.url}" alt="${short.snippet.title}" />
                                <div class="short-badge">Shorts</div>
                            </div>
                            <div class="short-info">
                                <h3 class="short-title">${short.snippet.title}</h3>
                                <p class="short-channel">${short.snippet.channelTitle}</p>
                            </div>
                        </div>
                    `;
                });
            } else {
                shortsList.innerHTML = "<p class='loading'>Không tìm thấy Shorts nào.</p>";
            }
        })
        .catch(error => {
            console.error("Lỗi khi tải Shorts:", error);
            shortsList.innerHTML = "<p class='loading'>Không thể tải Shorts. Vui lòng thử lại sau.</p>";
        });
}

function watchShort(shortId) {
    window.location.href = `video.html?id=${shortId}&type=short`;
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

document.getElementById("searchBox").addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        searchVideos();
    }
});

loadShorts();

