// Global variables
let allLobbiesData = null;
let currentLanguageFilter = 'all';
let friendsList = [];

// Storage key for friends list
const FRIENDS_KEY = 'clocktower_friends_list';

// Function to analyze the BOTC lobby page
async function analyzePage() {
  const errorDiv = document.getElementById('error-message');
  const loadingDiv = document.getElementById('loading');
  const contentDiv = document.getElementById('content');
  
  // Reset UI
  errorDiv.style.display = 'none';
  loadingDiv.style.display = 'block';
  contentDiv.style.display = 'none';
  
  try {
    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Check if we're on the BOTC site
    if (!tab.url || !tab.url.includes('botc.app')) {
      showError('This extension only works on Blood on the Clocktower Online (botc.app)');
      return;
    }

    // Execute script in the content page to extract lobby data
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractLobbyData
    });

    if (results && results[0] && results[0].result) {
      const data = results[0].result;
      
      if (data.error) {
        showError(data.error);
        return;
      }
      
      // Display the lobby data
      displayLobbyData(data);
      
      loadingDiv.style.display = 'none';
      contentDiv.style.display = 'block';
    } else {
      showError('Failed to extract lobby data from the page');
    }
  } catch (error) {
    console.error('Error analyzing page:', error);
    showError('Error: ' + error.message);
  }
}

// Function that runs in the context of the BOTC webpage
function extractLobbyData() {
  try {
    // Check if we're on the lobby page
    const lobbyElement = document.querySelector('#lobby');
    if (!lobbyElement) {
      return { error: 'Not on the lobby page. Please navigate to the BOTC lobby.' };
    }
    
    // Extract server statistics from header
    const header = lobbyElement.querySelector('header');
    let totalUsers = 0;
    let totalGames = 0;
    
    if (header) {
      const rightSpan = header.querySelector('.right');
      if (rightSpan) {
        const text = rightSpan.textContent;
        const userMatch = text.match(/(\d+)\s+users/);
        const gameMatch = text.match(/(\d+)\s+public games/);
        if (userMatch) totalUsers = parseInt(userMatch[1]);
        if (gameMatch) totalGames = parseInt(gameMatch[1]);
      }
    }
    
    // Extract lobby information
    const lobbies = [];
    const summaryRows = lobbyElement.querySelectorAll('tr.summary');
    
    summaryRows.forEach((summaryRow, index) => {
      const detailsRow = summaryRow.nextElementSibling;
      
      // Extract language from flag image
      const languageCell = summaryRow.querySelectorAll('td')[1];
      let language = 'en';
      let languageName = 'English';
      if (languageCell) {
        const flagImg = languageCell.querySelector('img');
        if (flagImg) {
          language = flagImg.getAttribute('alt') || 'en';
          languageName = flagImg.getAttribute('title') || 'English';
        }
      }
      
      // Extract lobby name
      const lobbyButton = summaryRow.querySelector('.button.primary');
      const lobbyName = lobbyButton ? lobbyButton.textContent.trim() : 'Unknown';
      
      // Extract script/edition
      const editionCell = summaryRow.querySelectorAll('td')[2];
      let script = 'Unknown';
      let scriptDetail = '';
      if (editionCell) {
        const editionSpan = editionCell.querySelector('span');
        const editionDiv = editionCell.querySelector('div');
        script = editionSpan ? editionSpan.textContent.trim() : 'Unknown';
        scriptDetail = editionDiv ? editionDiv.textContent.trim() : '';
      }
      
      // Extract storyteller(s)
      const storytellerCell = summaryRow.querySelectorAll('td')[3];
      const storytellers = [];
      if (storytellerCell) {
        const stSpans = storytellerCell.querySelectorAll('span');
        stSpans.forEach(span => {
          const text = span.textContent.trim().replace(/,\s*$/, '');
          if (text) storytellers.push(text);
        });
      }
      
      // Extract player count
      const playersCell = summaryRow.querySelectorAll('td')[4];
      let playerCount = 'Unknown';
      let spectatorCount = 0;
      if (playersCell) {
        const text = playersCell.textContent.trim();
        playerCount = text.split('\n')[0].trim();
        const specMatch = text.match(/(\d+)\s*$/);
        if (specMatch) spectatorCount = parseInt(specMatch[1]);
      }
      
      // Extract game phase/status
      const phaseCell = summaryRow.querySelectorAll('td')[5];
      let phase = 'Unknown';
      if (phaseCell) {
        phase = phaseCell.textContent.trim().replace(/\s+/g, ' ');
      }
      
      // Extract player names from details row
      const players = [];
      const spectators = [];
      
      if (detailsRow && detailsRow.classList.contains('details')) {
        const playersList = detailsRow.querySelector('.players');
        if (playersList) {
          const playerSpans = playersList.querySelectorAll('span.player');
          playerSpans.forEach(span => {
            const name = span.textContent.trim().replace(/,\s*$/, '');
            const isDead = span.classList.contains('dead');
            const hasNoVote = span.classList.contains('voteless');
            const isEmpty = span.classList.contains('empty');
            
            if (!isEmpty && name) {
              players.push({
                name: name,
                dead: isDead,
                voteless: hasNoVote
              });
            }
          });
        }
        
        const spectatorsList = detailsRow.querySelector('.spectators');
        if (spectatorsList) {
          const specSpans = spectatorsList.querySelectorAll('span');
          specSpans.forEach(span => {
            const name = span.textContent.trim();
            if (name && !name.startsWith('Spectators:')) {
              spectators.push(name);
            }
          });
        }
      }
      
      lobbies.push({
        name: lobbyName,
        language: language,
        languageName: languageName,
        script: script,
        scriptDetail: scriptDetail,
        storytellers: storytellers,
        playerCount: playerCount,
        spectatorCount: spectatorCount,
        phase: phase,
        players: players,
        spectators: spectators
      });
    });
    
    return {
      totalUsers: totalUsers,
      totalGames: totalGames,
      lobbies: lobbies
    };
    
  } catch (error) {
    return { error: 'Error extracting lobby data: ' + error.message };
  }
}

// Load friends from storage
async function loadFriends() {
  try {
    const result = await chrome.storage.sync.get(FRIENDS_KEY);
    friendsList = result[FRIENDS_KEY] || [];
  } catch (error) {
    console.error('Error loading friends:', error);
    friendsList = [];
  }
}

// Display lobby data in the popup
async function displayLobbyData(data) {
  // Store the data globally
  allLobbiesData = data;
  
  // Load friends list
  await loadFriends();
  
  // Display statistics
  document.getElementById('total-users').textContent = data.totalUsers;
  document.getElementById('total-games').textContent = data.totalGames;
  
  // Build language filter options
  buildLanguageFilter(data.lobbies);
  
  // Filter and display lobbies
  filterAndDisplayLobbies();
}

// Build language filter dropdown
function buildLanguageFilter(lobbies) {
  const languageFilter = document.getElementById('language-filter');
  
  // Get unique languages
  const languages = new Map();
  lobbies.forEach(lobby => {
    if (!languages.has(lobby.language)) {
      languages.set(lobby.language, lobby.languageName);
    }
  });
  
  // Clear existing options except "All Languages"
  languageFilter.innerHTML = '<option value="all">All Languages</option>';
  
  // Add language options sorted alphabetically
  const sortedLanguages = Array.from(languages.entries()).sort((a, b) => 
    a[1].localeCompare(b[1])
  );
  
  sortedLanguages.forEach(([code, name]) => {
    const option = document.createElement('option');
    option.value = code;
    option.textContent = name;
    languageFilter.appendChild(option);
  });
  
  // Set current filter value
  languageFilter.value = currentLanguageFilter;
  
  // Add event listener for filter changes
  languageFilter.onchange = () => {
    currentLanguageFilter = languageFilter.value;
    filterAndDisplayLobbies();
  };
}

// Filter and display lobbies based on current filter
function filterAndDisplayLobbies() {
  if (!allLobbiesData) return;
  
  // Filter lobbies by language
  let filteredLobbies = currentLanguageFilter === 'all' 
    ? allLobbiesData.lobbies 
    : allLobbiesData.lobbies.filter(lobby => lobby.language === currentLanguageFilter);
  
  // Sort lobbies: friends first, then others
  filteredLobbies.sort((a, b) => {
    const aHasFriend = a.players.some(player => friendsList.includes(player.name)) ||
                      a.spectators.some(spec => friendsList.includes(spec));
    const bHasFriend = b.players.some(player => friendsList.includes(player.name)) ||
                      b.spectators.some(spec => friendsList.includes(spec));
    
    // Friends first (true < false in reverse order)
    if (aHasFriend && !bHasFriend) return -1;
    if (!aHasFriend && bHasFriend) return 1;
    return 0;
  });
  
  // Update lobby count
  const lobbyCount = document.getElementById('lobby-count');
  lobbyCount.textContent = `(${filteredLobbies.length} ${filteredLobbies.length === 1 ? 'lobby' : 'lobbies'})`;
  
  // Display lobbies
  const lobbiesList = document.getElementById('lobbies-list');
  lobbiesList.innerHTML = '';
  
  if (filteredLobbies.length === 0) {
    lobbiesList.innerHTML = '<p class="no-lobbies">No lobbies found for this language</p>';
    return;
  }
  
  filteredLobbies.forEach((lobby, index) => {
    const lobbyCard = document.createElement('div');
    lobbyCard.className = 'lobby-card';
    
    // Check if lobby has a friend
    const hasFriend = lobby.players.some(player => friendsList.includes(player.name)) ||
                      lobby.spectators.some(spec => friendsList.includes(spec));
    
    if (hasFriend) {
      lobbyCard.classList.add('has-friend');
    }
    
    let html = `
      <div class="lobby-header">
        <h3>${escapeHtml(lobby.name)}</h3>
        <span class="phase-badge">${escapeHtml(lobby.phase)}</span>
      </div>
      
      <div class="lobby-info">
        <div class="info-row">
          <strong>Script:</strong> ${escapeHtml(lobby.script)}
          ${lobby.scriptDetail ? `<br><span class="script-detail">${escapeHtml(lobby.scriptDetail)}</span>` : ''}
        </div>
        
        <div class="info-row">
          <strong>Storyteller${lobby.storytellers.length > 1 ? 's' : ''}:</strong> 
          ${lobby.storytellers.map(st => escapeHtml(st)).join(', ')}
        </div>
        
        <div class="info-row">
          <strong>Players:</strong> ${escapeHtml(lobby.playerCount)}
          ${lobby.spectatorCount > 0 ? ` (+${lobby.spectatorCount} spectators)` : ''}
        </div>
      </div>
    `;
    
    // Add player list if available
    if (lobby.players.length > 0) {
      html += '<div class="players-section">';
      html += '<strong>Player List:</strong>';
      html += '<div class="player-list">';
      lobby.players.forEach(player => {
        let playerClass = 'player-name';
        if (friendsList.includes(player.name)) playerClass += ' is-friend';
        if (player.dead) playerClass += ' dead';
        if (player.voteless) playerClass += ' no-vote';
        html += `<span class="${playerClass}">${escapeHtml(player.name)}</span>`;
      });
      html += '</div></div>';
    }
    
    // Add spectator list if available
    if (lobby.spectators.length > 0) {
      html += '<div class="spectators-section">';
      html += '<strong>Spectators:</strong> ';
      html += lobby.spectators.map(s => escapeHtml(s)).join(', ');
      html += '</div>';
    }
    
    lobbyCard.innerHTML = html;
    lobbiesList.appendChild(lobbyCard);
  });
}

// Show error message
function showError(message) {
  const errorDiv = document.getElementById('error-message');
  const loadingDiv = document.getElementById('loading');
  
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  loadingDiv.style.display = 'none';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Analyze page when popup opens
document.addEventListener('DOMContentLoaded', () => {
  analyzePage();
  
  // Add manage friends button handler
  document.getElementById('manage-friends-btn').addEventListener('click', () => {
    window.location.href = 'friends.html';
  });
});

// Add refresh button functionality
document.getElementById('refresh-btn').addEventListener('click', analyzePage);
