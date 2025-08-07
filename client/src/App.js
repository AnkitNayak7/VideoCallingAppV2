import React, { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import './App.css';

const App = () => {
  const [socket, setSocket] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [username, setUsername] = useState('');
  const [isInCall, setIsInCall] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [permissions, setPermissions] = useState({
    camera: false,
    microphone: false,
    location: false
  });
  const [permissionErrors, setPermissionErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [roomUsers, setRoomUsers] = useState([]);
  const [participants, setParticipants] = useState([]);

  const localVideoRef = useRef();
  const peerConnections = useRef(new Map());

  // ICE servers configuration
  const iceServers = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' },
      { urls: 'stun:stun4.l.google.com:19302' }
    ],
    iceCandidatePoolSize: 10
  };

  // Update participants whenever roomUsers or remoteStreams change
  useEffect(() => {
    const updateParticipants = () => {
      // Start with local participant
      const localParticipant = {
        id: 'local',
        socketId: 'local',
        username: username,
        isLocal: true,
        stream: localStream,
        isMuted,
        isVideoOff
      };

      // Add remote participants from streams
      const remoteParticipants = Array.from(remoteStreams.entries()).map(([socketId, stream]) => {
        const user = roomUsers.find(u => u.socketId === socketId);
        return {
          id: socketId,
          socketId,
          username: user?.username || `User ${socketId.slice(-4)}`,
          isLocal: false,
          stream,
          isMuted: false, // TODO: Track remote user mute state
          isVideoOff: false // TODO: Track remote user video state
        };
      });

      // Add participants from roomUsers who don't have streams yet (excluding local user)
      const participantsWithoutStreams = roomUsers
        .filter(user => {
          // Exclude if user already has a stream
          if (remoteStreams.has(user.socketId)) {
            return false;
          }
          // Exclude if this is the local user (check by socketId or username)
          if (user.socketId === socket?.id || user.username === username) {
            return false;
          }
          return true;
        })
        .map(user => ({
          id: user.socketId,
          socketId: user.socketId,
          username: user.username || `User ${user.userId?.slice(-4) || 'Unknown'}`,
          isLocal: false,
          stream: null,
          isMuted: false,
          isVideoOff: false
        }));

      const allParticipants = [localParticipant, ...remoteParticipants, ...participantsWithoutStreams];
      
      // Remove duplicates based on socketId (extra safety)
      const uniqueParticipants = allParticipants.filter((participant, index, self) => 
        index === self.findIndex(p => p.socketId === participant.socketId)
      );

      setParticipants(uniqueParticipants);
    };

    updateParticipants();
  }, [roomUsers, remoteStreams, username, localStream, isMuted, isVideoOff, socket]);

  useEffect(() => {
    // Initialize socket connection
    let serverUrl;
    
    if (process.env.NODE_ENV === 'production') {
      // In production, use the same domain as the client
      serverUrl = window.location.origin;
    } else {
      // In development, use localhost:3001
      serverUrl = `http://${window.location.hostname}:3001`;
    }
    
    console.log('Connecting to server at:', serverUrl);
    const newSocket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      upgrade: true,
      rememberUpgrade: true
    });
    setSocket(newSocket);

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Socket event listeners
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('offer', handleOffer);
    socket.on('answer', handleAnswer);
    socket.on('ice-candidate', handleIceCandidate);
    socket.on('user-audio-toggled', handleUserAudioToggled);
    socket.on('user-video-toggled', handleUserVideoToggled);
    socket.on('room-users', handleRoomUsers);

    return () => {
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      socket.off('user-audio-toggled');
      socket.off('user-video-toggled');
      socket.off('room-users');
    };
  }, [socket]);

  // Handle video element when localStream changes
  useEffect(() => {
    if (localStream && localVideoRef.current) {
      console.log('Setting video srcObject from useEffect...');
      localVideoRef.current.srcObject = localStream;
      
      // Force play the video
      localVideoRef.current.play().catch(e => {
        console.error('Error playing video:', e);
      });
    }
  }, [localStream, isInCall]);

  // Additional useEffect to handle video element when it becomes available
  useEffect(() => {
    if (localStream && isInCall) {
      // Use a small delay to ensure the video element is rendered
      const timer = setTimeout(() => {
        if (localVideoRef.current) {
          console.log('Video element found, setting srcObject...');
          localVideoRef.current.srcObject = localStream;
          localVideoRef.current.play().catch(e => {
            console.error('Error playing video:', e);
          });
        } else {
          console.log('Video element not found yet, will retry...');
        }
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [localStream, isInCall]);

  // Retry peer connections when local stream becomes available
  useEffect(() => {
    if (localStream && isInCall && roomUsers.length > 0) {
      console.log('Local stream available, retrying peer connections for existing users');
      roomUsers.forEach(async (user) => {
        const socketId = user.socketId || user.userId;
        if (socketId && !peerConnections.current.has(socketId)) {
          console.log('Creating peer connection for existing user (retry):', socketId);
          await createPeerConnection(socketId);
        }
      });
    }
  }, [localStream, isInCall, roomUsers]);

  const requestPermissions = async () => {
    const errors = [];
    const newPermissions = { ...permissions };

    try {
      console.log('Requesting camera and microphone permissions...');
      
      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      console.log('Stream obtained:', stream);
      console.log('Stream tracks:', stream.getTracks());
      
      setLocalStream(stream);
      newPermissions.camera = true;
      newPermissions.microphone = true;

    } catch (error) {
      console.error('Error accessing media devices:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      errors.push('Camera and microphone access is required for video calls.');
      newPermissions.camera = false;
      newPermissions.microphone = false;
    }

    // Request location permission (optional)
    if ('geolocation' in navigator) {
      try {
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            enableHighAccuracy: false
          });
        });
        newPermissions.location = true;
      } catch (error) {
        console.log('Location permission denied or unavailable');
        newPermissions.location = false;
      }
    }

    setPermissions(newPermissions);
    setPermissionErrors(errors);

    return errors.length === 0;
  };

  const handleUserJoined = async (data) => {
    console.log('User joined:', data);
    // Don't create peer connection with ourselves
    if (data.socketId === socket?.id) {
      console.log('Ignoring join event from ourselves');
      return;
    }
    
    // Wait for local stream to be available with retry logic
    const waitForLocalStream = async (retries = 3) => {
      if (localStream) {
        await createPeerConnection(data.socketId);
        return;
      }
      
      if (retries > 0) {
        console.log(`Local stream not available yet, retrying in 1 second (${retries} retries left)`);
        setTimeout(async () => {
          await waitForLocalStream(retries - 1);
        }, 1000);
      } else {
        console.log('Local stream not available after all retries');
      }
    };
    
    await waitForLocalStream();
  };

  const handleUserLeft = (data) => {
    console.log('User left:', data);
    
    // Don't handle leave events from ourselves
    if (data.socketId === socket?.id) {
      console.log('Ignoring leave event from ourselves');
      return;
    }
    
    if (peerConnections.current.has(data.socketId)) {
      peerConnections.current.get(data.socketId).close();
      peerConnections.current.delete(data.socketId);
    }
    setRemoteStreams(prev => {
      const newStreams = new Map(prev);
      newStreams.delete(data.socketId);
      console.log('Removed stream for socketId:', data.socketId);
      console.log('Remaining streams:', newStreams.size);
      return newStreams;
    });
  };

  const handleRoomUsers = (users) => {
    console.log('Room users received:', users);
    setRoomUsers(users);
    
    // Create peer connections for existing users if we have a local stream
    if (users.length > 0) {
      const createConnectionsForUsers = async (retries = 3) => {
        if (localStream) {
          users.forEach(async (user) => {
            const socketId = user.socketId || user.userId;
            // Don't create peer connection with ourselves
            if (socketId && socketId !== socket?.id && !peerConnections.current.has(socketId)) {
              console.log('Creating peer connection for existing user:', socketId);
              await createPeerConnection(socketId);
            }
          });
        } else if (retries > 0) {
          console.log(`Local stream not available yet, retrying in 1 second (${retries} retries left)`);
          setTimeout(() => {
            createConnectionsForUsers(retries - 1);
          }, 1000);
        } else {
          console.log('Local stream not available after all retries');
        }
      };
      
      createConnectionsForUsers();
    }
  };

  const createPeerConnection = async (socketId) => {
    console.log('Creating peer connection for socketId:', socketId);
    
    // Don't create peer connection with ourselves
    if (socketId === socket?.id) {
      console.log('Attempted to create peer connection with ourselves, ignoring');
      return;
    }
    
    // Check if connection already exists
    if (peerConnections.current.has(socketId)) {
      const existingConnection = peerConnections.current.get(socketId);
      if (existingConnection.signalingState !== 'closed') {
        console.log('Peer connection already exists for socketId:', socketId);
        return;
      } else {
        // Clean up closed connection
        peerConnections.current.delete(socketId);
      }
    }
    
    const peerConnection = new RTCPeerConnection(iceServers);
    peerConnections.current.set(socketId, peerConnection);

    // Add local stream tracks to peer connection
    if (localStream) {
      console.log('Adding local tracks to peer connection');
      localStream.getTracks().forEach(track => {
        console.log('Adding track:', track.kind);
        peerConnection.addTrack(track, localStream);
      });
    } else {
      console.log('No local stream available yet');
    }

    // Handle incoming streams
    peerConnection.ontrack = (event) => {
      console.log('Received track from socketId:', socketId);
      console.log('Streams in event:', event.streams.length);
      if (event.streams && event.streams.length > 0) {
        const stream = event.streams[0];
        console.log('Stream tracks:', stream.getTracks().map(t => t.kind));
        setRemoteStreams(prev => {
          const newStreams = new Map(prev);
          newStreams.set(socketId, stream);
          console.log('Added stream for socketId:', socketId);
          console.log('Total streams now:', newStreams.size);
          return newStreams;
        });
      }
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('Sending ICE candidate to:', socketId);
        socket.emit('ice-candidate', {
          target: socketId,
          candidate: event.candidate
        });
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('Connection state changed for socketId:', socketId, 'State:', peerConnection.connectionState);
      if (peerConnection.connectionState === 'failed') {
        console.log('Connection failed for socketId:', socketId);
        // Retry connection after a delay
        setTimeout(async () => {
          if (peerConnections.current.has(socketId)) {
            console.log('Retrying connection for socketId:', socketId);
            peerConnections.current.delete(socketId);
            await createPeerConnection(socketId);
          }
        }, 5000);
      }
    };

    // Handle ICE connection state changes
    peerConnection.oniceconnectionstatechange = () => {
      console.log('ICE connection state changed for socketId:', socketId, 'State:', peerConnection.iceConnectionState);
    };

    // Create and send offer
    try {
      console.log('Creating offer for socketId:', socketId);
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      console.log('Sending offer to socketId:', socketId);
      socket.emit('offer', {
        target: socketId,
        offer: offer
      });
    } catch (error) {
      console.error('Error creating offer:', error);
    }
  };

  const handleOffer = async (data) => {
    console.log('Received offer from socketId:', data.from);
    
    // Don't handle offers from ourselves
    if (data.from === socket?.id) {
      console.log('Ignoring offer from ourselves');
      return;
    }
    
    // Check if we already have a connection for this peer
    if (peerConnections.current.has(data.from)) {
      const existingConnection = peerConnections.current.get(data.from);
      if (existingConnection.signalingState !== 'closed') {
        console.log('Ignoring offer - connection already exists for socketId:', data.from);
        return;
      } else {
        // Clean up closed connection
        peerConnections.current.delete(data.from);
      }
    }
    
    const peerConnection = new RTCPeerConnection(iceServers);
    peerConnections.current.set(data.from, peerConnection);

    // Add local stream tracks to peer connection
    if (localStream) {
      console.log('Adding local tracks to peer connection (offer)');
      localStream.getTracks().forEach(track => {
        console.log('Adding track:', track.kind);
        peerConnection.addTrack(track, localStream);
      });
    } else {
      console.log('No local stream available yet (offer)');
    }

    // Handle incoming streams
    peerConnection.ontrack = (event) => {
      console.log('Received track from socketId (offer):', data.from);
      console.log('Streams in event:', event.streams.length);
      if (event.streams && event.streams.length > 0) {
        const stream = event.streams[0];
        console.log('Stream tracks:', stream.getTracks().map(t => t.kind));
        setRemoteStreams(prev => {
          const newStreams = new Map(prev);
          newStreams.set(data.from, stream);
          console.log('Added stream for socketId (offer):', data.from);
          console.log('Total streams now:', newStreams.size);
          return newStreams;
        });
      }
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('Sending ICE candidate to:', data.from);
        socket.emit('ice-candidate', {
          target: data.from,
          candidate: event.candidate
        });
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log('Connection state changed for socketId (offer):', data.from, 'State:', peerConnection.connectionState);
      if (peerConnection.connectionState === 'failed' || peerConnection.connectionState === 'closed') {
        console.log('Cleaning up failed/closed connection for socketId:', data.from);
        peerConnections.current.delete(data.from);
        setRemoteStreams(prev => {
          const newStreams = new Map(prev);
          newStreams.delete(data.from);
          return newStreams;
        });
      }
    };

    // Handle ICE connection state changes
    peerConnection.oniceconnectionstatechange = () => {
      console.log('ICE connection state changed for socketId (offer):', data.from, 'State:', peerConnection.iceConnectionState);
    };

    try {
      console.log('Setting remote description for socketId:', data.from);
      await peerConnection.setRemoteDescription(data.offer);
      console.log('Creating answer for socketId:', data.from);
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      console.log('Sending answer to socketId:', data.from);
      socket.emit('answer', {
        target: data.from,
        answer: answer
      });
    } catch (error) {
      console.error('Error handling offer:', error);
      // Clean up the connection on error
      peerConnections.current.delete(data.from);
    }
  };

  const handleAnswer = async (data) => {
    // Don't handle answers from ourselves
    if (data.from === socket?.id) {
      console.log('Ignoring answer from ourselves');
      return;
    }
    
    const peerConnection = peerConnections.current.get(data.from);
    if (peerConnection) {
      try {
        // Check if we're in the correct state to set remote description
        if (peerConnection.signalingState === 'have-local-offer') {
          console.log('Setting remote description for socketId:', data.from);
          await peerConnection.setRemoteDescription(data.answer);
        } else {
          console.log('Ignoring answer - wrong signaling state:', peerConnection.signalingState, 'for socketId:', data.from);
        }
      } catch (error) {
        console.error('Error handling answer:', error);
        // If there's an error, try to clean up the connection
        if (peerConnection.signalingState === 'closed') {
          peerConnections.current.delete(data.from);
        }
      }
    } else {
      console.log('No peer connection found for socketId:', data.from);
    }
  };

  const handleIceCandidate = async (data) => {
    // Don't handle ICE candidates from ourselves
    if (data.from === socket?.id) {
      console.log('Ignoring ICE candidate from ourselves');
      return;
    }
    
    const peerConnection = peerConnections.current.get(data.from);
    if (peerConnection) {
      try {
        // Only add ICE candidate if the connection is in the right state
        if (peerConnection.remoteDescription && peerConnection.remoteDescription.type) {
          await peerConnection.addIceCandidate(data.candidate);
        } else {
          console.log('Ignoring ICE candidate - remote description not set for socketId:', data.from);
        }
      } catch (error) {
        console.error('Error adding ICE candidate:', error);
        // Don't log errors for already closed connections
        if (peerConnection.connectionState !== 'closed') {
          console.log('ICE candidate error for socketId:', data.from, 'State:', peerConnection.connectionState);
        }
      }
    } else {
      console.log('No peer connection found for ICE candidate from socketId:', data.from);
    }
  };

  const handleUserAudioToggled = (data) => {
    // Don't handle audio toggle events from ourselves
    if (data.socketId === socket?.id) {
      console.log('Ignoring audio toggle event from ourselves');
      return;
    }
    
    // Handle remote user audio toggle
    console.log('Remote user audio toggled:', data);
    setParticipants(prev => 
      prev.map(p => 
        p.socketId === data.socketId 
          ? { ...p, isMuted: data.isMuted }
          : p
      )
    );
  };

  const handleUserVideoToggled = (data) => {
    // Don't handle video toggle events from ourselves
    if (data.socketId === socket?.id) {
      console.log('Ignoring video toggle event from ourselves');
      return;
    }
    
    // Handle remote user video toggle
    console.log('Remote user video toggled:', data);
    setParticipants(prev => 
      prev.map(p => 
        p.socketId === data.socketId 
          ? { ...p, isVideoOff: data.isVideoOff }
          : p
      )
    );
  };

  const joinCall = async () => {
    if (!roomId.trim() || !username.trim()) {
      alert('Please enter both room ID and username');
      return;
    }

    setIsLoading(true);
    const permissionsGranted = await requestPermissions();

    if (!permissionsGranted) {
      setIsLoading(false);
      return;
    }

    socket.emit('join-room', roomId, Date.now().toString(), username);
    setIsInCall(true);
    setIsLoading(false);
  };

  const leaveCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }

    // Close all peer connections
    peerConnections.current.forEach(connection => {
      connection.close();
    });
    peerConnections.current.clear();

    setLocalStream(null);
    setRemoteStreams(new Map());
    setIsInCall(false);
    setRoomId('');
    setUsername('');
    setPermissions({ camera: false, microphone: false, location: false });
    setPermissionErrors([]);
    setRoomUsers([]);
    setParticipants([]);
  };

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
        socket.emit('toggle-audio', !audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
        socket.emit('toggle-video', !videoTrack.enabled);
      }
    }
  };

  // Calculate grid layout based on number of participants
  const getGridLayout = useCallback((totalParticipants) => {
    console.log('Calculating grid layout for', totalParticipants, 'participants');
    
    // Simple grid calculation that works reliably
    if (totalParticipants <= 1) return { columns: 1, rows: 1 };
    if (totalParticipants <= 2) return { columns: 2, rows: 1 };
    if (totalParticipants <= 4) return { columns: 2, rows: 2 };
    if (totalParticipants <= 6) return { columns: 3, rows: 2 };
    if (totalParticipants <= 9) return { columns: 3, rows: 3 };
    if (totalParticipants <= 12) return { columns: 4, rows: 3 };
    return { columns: 4, rows: 4 }; // For 13+ participants
  }, []);

  // Get participants to display (limit to 16 for better grid layout)
  const getDisplayParticipants = useCallback(() => {
    const maxDisplay = 16;
    const displayParticipants = participants.slice(0, maxDisplay);
    const remainingCount = Math.max(0, participants.length - maxDisplay);

    console.log('Display participants:', displayParticipants.length);
    console.log('Remaining count:', remainingCount);

    return { displayParticipants, remainingCount };
  }, [participants]);

  if (isInCall) {
    const { displayParticipants, remainingCount } = getDisplayParticipants();
    const totalDisplayItems = displayParticipants.length + (remainingCount > 0 ? 1 : 0);
    const { columns, rows } = getGridLayout(totalDisplayItems);

    console.log('Grid layout:', { columns, rows, totalDisplayItems });

    return (
      <div className="container">
        {/* Meeting ID display */}
        <div style={{
          position: 'fixed',
          top: '10px',
          left: '10px',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '10px',
          borderRadius: '5px',
          fontSize: '14px',
          zIndex: 1001
        }}>
          <div><strong>Meeting ID:</strong> {roomId}</div>
          <div><strong>Your Name:</strong> {username}</div>
          <div><strong>Participants:</strong> {participants.length}</div>
        </div>

        <div 
          className="video-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, 1fr)`,
            gridTemplateRows: `repeat(${rows}, 1fr)`,
            gap: '20px',
            height: 'calc(100vh - 140px)',
            width: '100%',
            marginTop: '20px',
            marginBottom: '100px',
            maxWidth: '100%',
            overflow: 'hidden'
          }}
        >
          {/* Display participants */}
          {displayParticipants.map((participant) => (
            <div key={participant.id} className="video-container">
              {participant.isLocal ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{ 
                    border: '2px solid red',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    backgroundColor: '#000'
                  }}
                  onLoadedMetadata={() => {
                    console.log('Video metadata loaded');
                    if (localVideoRef.current && localStream) {
                      const playPromise = localVideoRef.current.play();
                      if (playPromise !== undefined) {
                        playPromise.catch(e => {
                          // Only log errors that aren't about interrupted play requests
                          if (e.name !== 'AbortError' && !e.message.includes('interrupted')) {
                            console.error('Error playing video:', e);
                          }
                        });
                      }
                    }
                  }}
                  onCanPlay={() => {
                    console.log('Video can play');
                  }}
                  onError={(e) => {
                    console.error('Video error:', e);
                  }}
                />
              ) : participant.stream ? (
                <video
                  autoPlay
                  playsInline
                  ref={(el) => {
                    if (el && participant.stream) {
                      console.log('Setting remote video srcObject for:', participant.id);
                      el.srcObject = participant.stream;
                      // Use a more robust play approach
                      const playPromise = el.play();
                      if (playPromise !== undefined) {
                        playPromise.catch(e => {
                          // Only log errors that aren't about interrupted play requests
                          if (e.name !== 'AbortError' && !e.message.includes('interrupted')) {
                            console.error('Error playing remote video:', e);
                          }
                        });
                      }
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    backgroundColor: '#000'
                  }}
                  onLoadedMetadata={() => {
                    console.log('Remote video metadata loaded for:', participant.id);
                  }}
                  onCanPlay={() => {
                    console.log('Remote video can play for:', participant.id);
                  }}
                  onError={(e) => {
                    console.error('Remote video error for:', participant.id, e);
                  }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#2c3e50',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '24px'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '48px', marginBottom: '10px' }}>👤</div>
                    <div>{participant.username}</div>
                    <div style={{ fontSize: '12px', opacity: 0.7 }}>Connecting...</div>
                  </div>
                </div>
              )}
              <div className="video-overlay">
                <h3>
                  {participant.username} {participant.isLocal ? '(You)' : ''}
                  {participant.isMuted && ' 🔇'}
                  {participant.isVideoOff && ' 📹'}
                </h3>
              </div>
            </div>
          ))}

          {/* Show "+" indicator for additional participants */}
          {remainingCount > 0 && (
            <div className="video-container additional-participants">
              <div className="additional-participants-content">
                <div className="plus-icon">+{remainingCount}</div>
                <p>More participants</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="controls">
          <button
            className={`control-btn ${isMuted ? 'muted' : ''}`}
            onClick={toggleMute}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🎤'}
          </button>
          <button
            className={`control-btn ${isVideoOff ? 'muted' : ''}`}
            onClick={toggleVideo}
            title={isVideoOff ? 'Turn on video' : 'Turn off video'}
          >
            {isVideoOff ? '📹' : '📷'}
          </button>
          <button
            className="control-btn btn-danger"
            onClick={leaveCall}
            title="Leave call"
          >
            📞
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Video Calling App</h1>
        <p>Join a video call by entering a room ID and your name.</p>

        {permissionErrors.length > 0 && (
          <div className="permission-error">
            <h3>Permission Required</h3>
            {permissionErrors.map((error, index) => (
              <p key={index}>{error}</p>
            ))}
            <p>
              <strong>How to enable:</strong> Click the camera/microphone icon in your browser's address bar 
              and select "Allow" for this site.
            </p>
          </div>
        )}

        <div className="input-group">
          <label htmlFor="roomId">Room ID:</label>
          <input
            type="text"
            id="roomId"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter room ID"
            disabled={isLoading}
          />
        </div>

        <div className="input-group">
          <label htmlFor="username">Your Name:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
            disabled={isLoading}
          />
        </div>

        <button
          className="btn"
          onClick={joinCall}
          disabled={isLoading || !roomId.trim() || !username.trim()}
        >
          {isLoading ? 'Joining...' : 'Join Call'}
        </button>

        {isLoading && (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
