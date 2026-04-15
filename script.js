const api = "https://jiosaavn-api-inky-six.vercel.app/api";

const audio = document.getElementById("audio");
const results = document.getElementById("results");

const normalHeader = document.getElementById("normalHeader");
const searchHeader = document.getElementById("searchHeader");

const searchIcon = document.getElementById("searchIcon");
const closeSearch = document.getElementById("closeSearch");
const searchInput = document.getElementById("searchInput");

const title = document.getElementById("title");
const artist = document.getElementById("artist");
const cover = document.getElementById("cover");

const bigCover = document.getElementById("bigCover");
const bigTitle = document.getElementById("bigTitle");
const bigArtist = document.getElementById("bigArtist");

const miniPlay = document.getElementById("miniPlay");
const playBtn = document.getElementById("playBtn");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");

const miniPlayer = document.getElementById("miniPlayer");
const fullPlayer = document.getElementById("fullPlayer");
const closePlayer = document.getElementById("closePlayer");

//const creatorTxt = document.getElementById("creatorTxt");

let songs = [];
let currentIndex = -1;

let page = 1;
let loading = false;
let homeQuery = "bollywood";


/* HEADER SWITCH */

function openSearch(){

normalHeader.style.display = "none";
//creatorTxt.style.display = "none";
searchHeader.style.display = "flex";

history.pushState({page:"search"},"","?search");

searchInput.focus();

}

function closeSearchPage(){

searchHeader.style.display = "none";
//creatorTxt.style.display = "block";
normalHeader.style.display = "flex";

history.pushState({page:"home"},"","/");

searchInput.value = "";
loadHomeSongs(true);

}

searchIcon.onclick = openSearch;
closeSearch.onclick = closeSearchPage;


/* HOMEPAGE SONGS */

async function loadHomeSongs(reset=false){

if(loading) return;
loading = true;

if(reset){
page = 1;
songs = [];
results.innerHTML = "";
}

try{

const res = await fetch(`${api}/search/songs?query=${homeQuery}&page=${page}`);
const data = await res.json();

const newSongs = data?.data?.results || [];

newSongs.forEach(song=>{
songs.push(song);
});

newSongs.forEach((song,index)=>{

const realIndex = songs.length - newSongs.length + index;

const div = document.createElement("div");
div.className = "song";

div.innerHTML = `
<img src="${song.image?.[2]?.url}">
<p>${song.name}</p>
<small>${song.primaryArtists}</small>
`;

div.onclick = () => playSong(realIndex);

results.appendChild(div);

});

page++;

}catch(err){
console.log(err);
}

loading = false;

}


/* SEARCH */

async function searchSongs(query){

if(!query){
history.pushState({page:"home"},"","/");
loadHomeSongs(true);
return;
}

/* UPDATE URL WITH QUERY */

history.replaceState(
{page:"search"},
"",
`?search&q=${encodeURIComponent(query)}`
);


results.innerHTML = "Loading...";

try{

const res = await fetch(`${api}/search/songs?query=${encodeURIComponent(query)}`);
const data = await res.json();

songs = data?.data?.results || [];

results.innerHTML = "";

songs.forEach((song,index)=>{

const div = document.createElement("div");
div.className = "song";

div.innerHTML = `
<img src="${song.image?.[2]?.url}">
<p>${song.name}</p>
<small>${song.primaryArtists}</small>
`;

div.onclick = () => playSong(index);

results.appendChild(div);

});

}catch(err){

console.log(err);
results.innerHTML = "Error loading songs";

}

}

searchInput.addEventListener("input",()=>{
searchSongs(searchInput.value.trim());
});


/* PLAYER */

function playSong(index){

const song = songs[index];
currentIndex = index;

title.innerText = song.name;
artist.innerText = song.primaryArtists;

bigTitle.innerText = song.name;
bigArtist.innerText = song.primaryArtists;

const img = song.image?.[2]?.url || "";

cover.src = img;
bigCover.src = img;

audio.src = song.downloadUrl[song.downloadUrl.length-1].url;

audio.play();

miniPlayer.style.display = "flex";

updateButtons();

/* SAVE STATE */

localStorage.setItem("opify_song", JSON.stringify(song));
localStorage.setItem("opify_playlist", JSON.stringify(songs));
localStorage.setItem("opify_index", currentIndex);
localStorage.setItem("opify_playing","true");
localStorage.setItem("opify_time","0");

}


function togglePlay(){

if(audio.paused){

audio.play();
localStorage.setItem("opify_playing","true");

}else{

audio.pause();
localStorage.setItem("opify_playing","false");

}

updateButtons();

}


function updateButtons(){

if(audio.paused){

miniPlay.classList.remove("pause");
playBtn.classList.remove("pause");

}else{

miniPlay.classList.add("pause");
playBtn.classList.add("pause");

}

}


function nextSong(){
if(currentIndex < songs.length-1){
playSong(currentIndex+1);
}
}

function prevSong(){
if(currentIndex > 0){
playSong(currentIndex-1);
}
}


miniPlay.onclick = (e)=>{
e.stopPropagation();
togglePlay();
};

miniPlayer.onclick = ()=>{
fullPlayer.classList.add("active");
};

closePlayer.onclick = ()=>{
fullPlayer.classList.remove("active");
};


/* PLAYER TIME */

audio.addEventListener("timeupdate",()=>{

if(audio.duration){

progress.value = (audio.currentTime/audio.duration)*100;

currentTimeEl.innerText = formatTime(audio.currentTime);
durationEl.innerText = formatTime(audio.duration);

localStorage.setItem("opify_time", audio.currentTime);

}

});

progress.addEventListener("input",()=>{
if(audio.duration){
audio.currentTime = (progress.value/100)*audio.duration;
}
});

volume.addEventListener("input",()=>{
audio.volume = volume.value;
});

audio.addEventListener("ended",()=>{
nextSong();
});


function formatTime(seconds){

const mins = Math.floor(seconds/60);
const secs = Math.floor(seconds%60).toString().padStart(2,"0");

return `${mins}:${secs}`;

}


/* RESTORE PLAYER */

function restorePlayer(){

const savedSong = localStorage.getItem("opify_song");
const savedPlaylist = localStorage.getItem("opify_playlist");
const savedIndex = localStorage.getItem("opify_index");

if(!savedSong) return;

const song = JSON.parse(savedSong);

if(savedPlaylist){
songs = JSON.parse(savedPlaylist);
}

if(savedIndex){
currentIndex = Number(savedIndex);
}

title.innerText = song.name;
artist.innerText = song.primaryArtists;

bigTitle.innerText = song.name;
bigArtist.innerText = song.primaryArtists;

const img = song.image?.[2]?.url || "";

cover.src = img;
bigCover.src = img;

audio.src = song.downloadUrl[song.downloadUrl.length-1].url;

miniPlayer.style.display = "flex";

const savedTime = localStorage.getItem("opify_time");

if(savedTime){
audio.currentTime = savedTime;
}

const savedPlaying = localStorage.getItem("opify_playing");

if(savedPlaying === "true"){
audio.play().catch(()=>{});
}

updateButtons();

}


/* INFINITE SCROLL */

window.addEventListener("scroll",()=>{

if(window.innerHeight + window.scrollY >= document.body.offsetHeight - 300){

loadHomeSongs();

}

});


/* HANDLE ?search */

window.addEventListener("popstate",()=>{

if(location.search.includes("search")){
openSearch();
}else{
closeSearchPage();
}

});


/* INITIAL LOAD */

window.addEventListener("load",()=>{

restorePlayer();

//const queries = ["bollywood","punjabi","english","arijit","weeknd","love"];

const queries = [
  "bollywood",
  "punjabi",
  "english",
  "arijit singh",
  "the weeknd",
  "love songs",
  "lofi",
  "sad songs",
  "party songs",
  "romantic songs",
  "workout music",
  "chill music",
  "indie music",
  "rap",
  "hip hop",
  "kpop",
  "edm",
  "dance music",
  "90s hits",
  "2000s hits",
  "trending songs",
  "viral songs",
  "reels trending",
  "top hits",
  "new releases",
  "taylor swift",
  "drake",
  "diljit dosanjh",
  "ar rahman",
  "atif aslam",
  "neha kakkar",
  "shreya ghoshal",
  "badshah",
  "yo yo honey singh",
  "sidhu moose wala",
  "alan walker",
  "justin bieber",
  "billie eilish",
  "imagine dragons",
  "maroon 5",
  "study music",
  "sleep music",
  "road trip songs",
  "gym playlist",
  "motivation songs",
  "heartbreak songs",
  "old bollywood",
  "desi hip hop",
  "instrumental",
  "acoustic",
  "phonk",
  "drift phonk",
  "brazilian phonk",
  "brazilian funk",
  "funk carioca",
  "trap",
  "trap remix",
  "night drive",
  "dark phonk",
  "gaming music",
  "anime songs",
  "jpop",
  "cpop",
  "afrobeats",
  "latin pop",
  "reggaeton",
  "spanish songs",
  "french songs",
  "turkish songs",
  "arabic songs",
  "pakistani songs",
  "indie pop",
  "bedroom pop",
  "sad lofi",
  "lofi beats",
  "chillhop",
  "ambient music",
  "deep house",
  "future bass",
  "dubstep",
  "melodic dubstep",
  "progressive house",
  "techno",
  "tech house",
  "synthwave",
  "retrowave",
  "vaporwave",
  "phonk remix",
  "bass boosted",
  "slowed reverb",
  "nightcore",
  "tiktok songs",
  "spotify viral",
  "global hits",
  "summer hits",
  "winter vibes",
  "feel good songs",
  "throwback hits"
];

homeQuery = queries[Math.floor(Math.random()*queries.length)];

if(location.search.includes("search")){
openSearch();
}else{
loadHomeSongs(true);
}

});
