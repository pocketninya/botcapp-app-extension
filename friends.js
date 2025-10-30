// Storage key for friends list
const FRIENDS_KEY = 'clocktower_friends_list';

// Load and display friends when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadFriends();
  
  // Add event listeners
  document.getElementById('add-friend-btn').addEventListener('click', addFriend);
  document.getElementById('friend-name-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addFriend();
    }
  });
  document.getElementById('back-btn').addEventListener('click', () => {
    window.location.href = 'popup.html';
  });
});

// Load friends from storage
async function loadFriends() {
  try {
    const result = await chrome.storage.sync.get(FRIENDS_KEY);
    const friends = result[FRIENDS_KEY] || [];
    displayFriends(friends);
  } catch (error) {
    console.error('Error loading friends:', error);
  }
}

// Display friends list
function displayFriends(friends) {
  const friendsList = document.getElementById('friends-list');
  const noFriends = document.getElementById('no-friends');
  
  friendsList.innerHTML = '';
  
  if (friends.length === 0) {
    noFriends.style.display = 'block';
    return;
  }
  
  noFriends.style.display = 'none';
  
  // Sort friends alphabetically
  friends.sort((a, b) => a.localeCompare(b));
  
  friends.forEach(friend => {
    const friendItem = document.createElement('div');
    friendItem.className = 'friend-item';
    
    const friendName = document.createElement('span');
    friendName.className = 'friend-name';
    friendName.textContent = friend;
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => removeFriend(friend);
    
    friendItem.appendChild(friendName);
    friendItem.appendChild(removeBtn);
    friendsList.appendChild(friendItem);
  });
}

// Add a new friend
async function addFriend() {
  const input = document.getElementById('friend-name-input');
  const friendName = input.value.trim();
  
  if (!friendName) {
    return;
  }
  
  try {
    const result = await chrome.storage.sync.get(FRIENDS_KEY);
    const friends = result[FRIENDS_KEY] || [];
    
    // Check if friend already exists
    if (friends.includes(friendName)) {
      alert('This friend is already in your list!');
      return;
    }
    
    // Add new friend
    friends.push(friendName);
    
    // Save to storage
    await chrome.storage.sync.set({ [FRIENDS_KEY]: friends });
    
    // Clear input and reload display
    input.value = '';
    displayFriends(friends);
    
  } catch (error) {
    console.error('Error adding friend:', error);
    alert('Failed to add friend. Please try again.');
  }
}

// Remove a friend
async function removeFriend(friendName) {
  if (!confirm(`Remove ${friendName} from your friends list?`)) {
    return;
  }
  
  try {
    const result = await chrome.storage.sync.get(FRIENDS_KEY);
    const friends = result[FRIENDS_KEY] || [];
    
    // Remove friend
    const updatedFriends = friends.filter(f => f !== friendName);
    
    // Save to storage
    await chrome.storage.sync.set({ [FRIENDS_KEY]: updatedFriends });
    
    // Reload display
    displayFriends(updatedFriends);
    
  } catch (error) {
    console.error('Error removing friend:', error);
    alert('Failed to remove friend. Please try again.');
  }
}
