(() => {
    const sampleImage = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="24" fill="#203e4b"/><circle cx="24" cy="19" r="8" fill="#a6ced1"/><path d="M10 43c2-10 8-14 14-14s12 4 14 14" fill="#a6ced1"/></svg>');
    const channels = Array.from({
        length: 8
    }, (_, index) => ({
        id: `example-${index + 1}`,
        name: `Пример ${index + 1}`,
        avatar: sampleImage,
        link: "",
        created: index < 4 ? "2018-01-01" : "2021-06-01",
        activityStart: index < 4 ? "2019-01-01" : "2021-06-01",
        lastActivity: "2021-12-01",
        views: (index + 2) * 24e4,
        subscribers: (index + 2) * 12e3,
        publishedVideos: (index + 2) * 24,
        likes: (index + 2) * 16e3,
        comments: (index + 2) * 1200,
        section: `Группа ${1 + index % 3}`,
        isLive: false
    }));
    const dates = Array.from({
        length: 24
    }, (_, index) => `${2020 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, "0")}-01`);
    const channelKeys = [ "01_channel_views", "02_channel_subscribers", "03_channel_likes", "04_channel_comments", "05_channel_published_videos", "06_channel_longevity", "07_channel_comments_per_1000_views", "08_channel_likes_per_1000_views" ];
    const videoKeys = [ "09_videos_normal_views", "10_videos_normal_comments", "11_videos_normal_likes" ];
    const videos = channels.flatMap((channel, index) => Array.from({
        length: 3
    }, (_, n) => ({
        id: `example-video-${index + 1}-${n + 1}`,
        name: `Пример видео ${index + 1}.${n + 1}`,
        secondary: channel.name,
        channelId: channel.id,
        section: channel.section,
        published: dates[(index + n) % 12],
        views: (index + 2) * (n + 3) * 12e3,
        likes: (index + 2) * (n + 3) * 900,
        comments: (index + 2) * (n + 3) * 30,
        image: sampleImage,
        link: "",
        channelLink: ""
    })));
    const frames = (items, metricIndex) => dates.map((date, frameIndex) => ({
        date: date,
        items: items.filter(item => !item.activityStart || item.activityStart <= date).map((item, index) => ({
            ...item,
            value: Math.round((frameIndex + 1) * (items.length - index + 2) * (metricIndex + 1) * 127),
            rank: index + 1,
            activeRecent: true,
            status: "active"
        }))
    }));
    window.RACE_FRAMES = {};
    channelKeys.forEach((key, index) => {
        window.RACE_FRAMES[key] = frames(channels, index);
    });
    videoKeys.forEach((key, index) => {
        window.RACE_FRAMES[key] = frames(videos, index);
    });
    window.RAIN_VIDEO_EVENTS = videos;
    window.RAIN_CHANNEL_EVENTS = Object.fromEntries(channels.map(channel => [ channel.id, videos.filter(video => video.channelId === channel.id) ]));
    window.CHANNEL_AVATARS = Object.fromEntries(channels.map(channel => [ channel.id, sampleImage ]));
    window.DASHBOARD_SAMPLE = {
        channels: channels,
        activeInfo: {
            activeIds: channels.map(channel => channel.id),
            activeCount: channels.length,
            totalCount: channels.length
        },
        videoCount: videos.length
    };
})();