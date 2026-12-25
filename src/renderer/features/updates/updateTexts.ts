// Text for each update state from updater.js
import type { UpdateStatus } from '../../shared/api/types';

export function toUpdateText(status: UpdateStatus) {
  switch (status.state) {
    case 'idle': return '';
    case 'dev': return 'Updates work only in the installed app.';
    case 'checking': return 'Checking for updates...';
    case 'latest': return 'You have the latest version.';
    case 'downloading': return `Downloading version ${status.version}: ${status.percent}%`;
    case 'ready': return `Version ${status.version} is ready. It will be installed after a restart.`;
    case 'error': return 'Could not check for updates. Try again later.';
  }
}
