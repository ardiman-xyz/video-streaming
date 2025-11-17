// WebRTC Configuration
const configuration = {
  iceServers: [
    {
      urls: 'stun:stun.l.google.com:19302'
    }
  ]
};

// Global variables
let socket;
let localStream;
let remoteStream;
let peerConnection;
let roomId;
let isAudioMuted = false;
let isVideoStopped = false;

// DOM Elements
const joinSection = document.getElementById('join-section');
const callSection = document.getElementById('call-section');
const roomIdInput = document.getElementById('room-id');
const joinBtn = document.getElementById('join-btn');
const errorMessage = document.getElementById('error-message');
const currentRoomId = document.getElementById('current-room-id');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const localVideo = document.getElementById('local-video');
const remoteVideo = document.getElementById('remote-video');
const remoteStatus = document.getElementById('remote-status');
const muteBtn = document.getElementById('mute-btn');
const videoBtn = document.getElementById('video-btn');
const endBtn = document.getElementById('end-btn');
const micOnIcon = document.getElementById('mic-on-icon');
const micOffIcon = document.getElementById('mic-off-icon');
const videoOnIcon = document.getElementById('video-on-icon');
const videoOffIcon = document.getElementById('video-off-icon');

// Initialize Socket.io
socket = io();

// Event Listeners
joinBtn.addEventListener('click', joinRoom);
  roomIdInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') joinRoom();
  });
muteBtn.addEventListener('click', toggleMute);
videoBtn.addEventListener('click', toggleVideo);
endBtn.addEventListener('click', endCall);

// Socket Event Handlers
socket.on('room-full', () => {
  showError('Room sudah penuh! Maksimal 2 user per room.');
  leaveCall();
});

socket.on('other-user', async (otherUserId) => {
  console.log('Other user in room:', otherUserId);
  updateStatus('connecting', 'Connecting...');
  await createPeerConnection(otherUserId);
  await createOffer(otherUserId);
});

socket.on('user-joined', async (userId) => {
  console.log('User joined:', userId);
  updateStatus('connecting', 'User joined, connecting...');
  await createPeerConnection(userId);
});

socket.on('offer', async (payload) => {
  console.log('Received offer from:', payload.sender);
  await createPeerConnection(payload.sender);
  await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
  const answer = await peerConnection.createAnswer();
  await peerConnection.setLocalDescription(answer);

  socket.emit('answer', {
    target: payload.sender,
    sdp: answer
  });
});

socket.on('answer', async (payload) => {
  console.log('Received answer from:', payload.sender);
  await peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
});

socket.on('ice-candidate', async (payload) => {
  console.log('Received ICE candidate from:', payload.sender);
  try {
    await peerConnection.addIceCandidate(new RTCIceCandidate(payload.candidate));
  } catch (error) {
    console.error('Error adding ICE candidate:', error);
  }
});

socket.on('user-disconnected', () => {
  console.log('User disconnected');
  updateStatus('disconnected', 'User disconnected');
  remoteStatus.textContent = 'User terputus';
  remoteStatus.classList.remove('hidden');
  closePeerConnection();
});

socket.on('call-ended', () => {
  console.log('Call ended by other user');
  alert('Call telah diakhiri oleh user lain');
  leaveCall();
});

// Join Room Function
async function joinRoom() {
  const id = roomIdInput.value.trim();

  if (!id) {
    showError('Masukkan Room ID terlebih dahulu!');
    return;
  }

  roomId = id;
  errorMessage.textContent = '';
  joinBtn.disabled = true;

  try {
    // Get user media
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    localVideo.srcObject = localStream;

    // Switch to call section
    joinSection.classList.remove('active');
    callSection.classList.add('active');
    currentRoomId.textContent = roomId;
    updateStatus('connecting', 'Joining room...');

    // Join room via socket
    socket.emit('join-room', roomId);

  } catch (error) {
    console.error('Error accessing media devices:', error);
    showError('Tidak dapat mengakses kamera/mikrofon. Pastikan izin telah diberikan.');
    joinBtn.disabled = false;
  }
}

// Create Peer Connection
async function createPeerConnection(otherUserId) {
  peerConnection = new RTCPeerConnection(configuration);

  // Add local stream tracks
  localStream.getTracks().forEach(track => {
    peerConnection.addTrack(track, localStream);
  });

  // Handle remote stream
  peerConnection.ontrack = (event) => {
    console.log('Received remote track');
    if (!remoteStream) {
      remoteStream = new MediaStream();
      remoteVideo.srcObject = remoteStream;
    }
    remoteStream.addTrack(event.track);
    remoteStatus.classList.add('hidden');
    updateStatus('connected', 'Connected');
  };

  // Handle ICE candidates
  peerConnection.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit('ice-candidate', {
        target: otherUserId,
        candidate: event.candidate
      });
    }
  };

  // Handle connection state changes
  peerConnection.onconnectionstatechange = () => {
    console.log('Connection state:', peerConnection.connectionState);

    switch (peerConnection.connectionState) {
      case 'connected':
        updateStatus('connected', 'Connected');
        break;
      case 'disconnected':
        updateStatus('disconnected', 'Disconnected');
        break;
      case 'failed':
        updateStatus('disconnected', 'Connection failed');
        break;
      case 'closed':
        updateStatus('disconnected', 'Connection closed');
        break;
    }
  };
}

// Create Offer
async function createOffer(otherUserId) {
  try {
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);

    socket.emit('offer', {
      target: otherUserId,
      sdp: offer
    });
  } catch (error) {
    console.error('Error creating offer:', error);
  }
}

// Toggle Mute
function toggleMute() {
  if (!localStream) return;

  const audioTrack = localStream.getAudioTracks()[0];
  if (audioTrack) {
    audioTrack.enabled = !audioTrack.enabled;
    isAudioMuted = !audioTrack.enabled;

    if (isAudioMuted) {
      micOnIcon.style.display = 'none';
      micOffIcon.style.display = 'block';
      muteBtn.classList.add('active');
      muteBtn.querySelector('span').textContent = 'Unmute';
    } else {
      micOnIcon.style.display = 'block';
      micOffIcon.style.display = 'none';
      muteBtn.classList.remove('active');
      muteBtn.querySelector('span').textContent = 'Mute';
    }
  }
}

// Toggle Video
function toggleVideo() {
  if (!localStream) return;

  const videoTrack = localStream.getVideoTracks()[0];
  if (videoTrack) {
    videoTrack.enabled = !videoTrack.enabled;
    isVideoStopped = !videoTrack.enabled;

    if (isVideoStopped) {
      videoOnIcon.style.display = 'none';
      videoOffIcon.style.display = 'block';
      videoBtn.classList.add('active');
      videoBtn.querySelector('span').textContent = 'Start Video';
    } else {
      videoOnIcon.style.display = 'block';
      videoOffIcon.style.display = 'none';
      videoBtn.classList.remove('active');
      videoBtn.querySelector('span').textContent = 'Stop Video';
    }
  }
}

// End Call
function endCall() {
  if (confirm('Akhiri panggilan?')) {
    socket.emit('end-call');
    leaveCall();
  }
}

// Leave Call
function leaveCall() {
  // Stop local stream
  if (localStream) {
    localStream.getTracks().forEach(track => track.stop());
    localStream = null;
  }

  // Close peer connection
  closePeerConnection();

  // Reset UI
  localVideo.srcObject = null;
  remoteVideo.srcObject = null;
  remoteStream = null;

  callSection.classList.remove('active');
  joinSection.classList.add('active');
  joinBtn.disabled = false;
  roomIdInput.value = '';

  // Reset button states
  isAudioMuted = false;
  isVideoStopped = false;
  micOnIcon.style.display = 'block';
  micOffIcon.style.display = 'none';
  videoOnIcon.style.display = 'block';
  videoOffIcon.style.display = 'none';
  muteBtn.classList.remove('active');
  videoBtn.classList.remove('active');
  muteBtn.querySelector('span').textContent = 'Mute';
  videoBtn.querySelector('span').textContent = 'Stop Video';

  remoteStatus.textContent = 'Menunggu user lain...';
  remoteStatus.classList.remove('hidden');
}

// Close Peer Connection
function closePeerConnection() {
  if (peerConnection) {
    peerConnection.close();
    peerConnection = null;
  }
}

// Update Status
function updateStatus(status, text) {
  statusText.textContent = text;
  statusIndicator.className = 'status-indicator ' + status;
}

// Show Error
function showError(message) {
  errorMessage.textContent = message;
  setTimeout(() => {
    errorMessage.textContent = '';
  }, 5000);
}
