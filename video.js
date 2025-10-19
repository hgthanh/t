const API_KEY = "AIzaSyAaXfoAEqvXZjoIy_GaboGCAMZXvYdmPOA";
const urlParams = new URLSearchParams(window.location.search);
const videoID = urlParams.get("id");
const videoType = urlParams.get("type") || "video";
let currentChannelId = null;

function loadVideoDetails() {
    if (!videoID) {
        document.getElementById("videoContainer").innerHTML = "<p class='loading'>ID video không hợp lệ!</p>";
        document.getElementById("videoTitle").textContent = "Video không tồn tại";
        return;
    }

    // Display video player
    if (videoType === 'short') {
        document.getElementById("videoContainer").innerHTML = `
            <div class="short-player">
                <iframe src="https://www.youtube.com/embed/${videoID}?autoplay=1&controls=1&modestbranding=1&rel=0" 
                        frameborder="0" 
                        allowfullscreen 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
                </iframe>
            </div>
        `;
    } else {
        document.getElementById("videoContainer").innerHTML = `
            <iframe src="https://www.youtube.com/embed/${videoID}?autoplay=1&controls=1&modestbranding=1&rel=0" 
                    frameborder="0" 
                    allowfullscreen 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
            </iframe>
        `;
    }

    // Load video details
    fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoID}&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            if (data.items && data.items.length > 0) {
                const video = data.items[0].snippet;
                const stats = data.items[0].statistics;
                
                document.title = `${video.title} - TeraTube`;
                document.getElementById("videoTitle").textContent = video.title;
                
                const viewCount = formatNumber(stats.viewCount);
                const likeCount = formatNumber(stats.likeCount);
                
                const channelId = video.channelId;
                
                document.getElementById("videoChannel").innerHTML = `
                    <strong>Kênh:</strong> <a href="channel.html?id=${channelId}" style="color: #ff0000; text-decoration: none;">${video.channelTitle}</a> <br>
                    <strong>Lượt xem:</strong> ${viewCount} | <strong>Lượt thích:</strong> ${likeCount}
                `;
            }
        })
        .catch(error => {
            console.error("Lỗi khi tải thông tin video:", error);
        });

    // Load related videos
    fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&relatedToVideoId=${videoID}&type=video&maxResults=12&key=${API_KEY}`)
        .then(response => response.json())
        .then(data => {
            const relatedVideosContainer = document.getElementById("relatedVideos");
            relatedVideosContainer.innerHTML = "";

            if (data.items && data.items.length > 0) {
                data.items.forEach(video => {
                    relatedVideosContainer.innerHTML += `
                        <div class="related-item" onclick="watchVideo('${video.id.videoId}')">
                            <div class="related-thumb">
                                <img src="${video.snippet.thumbnails.medium.url}" alt="${video.snippet.title}" />
                            </div>
                            <div class="related-info">
                                <h4 class="related-title">${video.snippet.title}</h4>
                            </div>
                        </div>
                    `;
                });
            } else {
                relatedVideosContainer.innerHTML = "<p class='loading'>Không có video liên quan nào.</p>";
            }
        })
        .catch(error => {
            console.error("Lỗi khi tải video liên quan:", error);
            document.getElementById("relatedVideos").innerHTML = "<p class='loading'>Không thể tải video liên quan.</p>";
        });
}

function formatNumber(num) {
    if (!num) return '0';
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

function watchVideo(newVideoID) {
    window.location.href = `video.html?id=${newVideoID}`;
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

// Interaction functions
function likeCurrentVideo() {
    if (typeof likeVideo === 'function') {
        likeVideo(videoID);
    }
}

function dislikeCurrentVideo() {
    if (typeof dislikeVideo === 'function') {
        dislikeVideo(videoID);
    }
}

function subscribeCurrentChannel() {
    if (currentChannelId && typeof subscribeToChannel === 'function') {
        subscribeToChannel(currentChannelId);
    }
}

function postCurrentComment() {
    const commentText = document.getElementById('commentInput').value;
    if (typeof postComment === 'function') {
        postComment(videoID, commentText);
    }
}

loadVideoDetails();