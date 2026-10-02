/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { createAkademiBackup, verifyAkademiBackupIntegrity } from '../src/backupService.js';

try {
  const meta = createAkademiBackup();
  const isValid = verifyAkademiBackupIntegrity();
  console.log(`[Osman Savaş Akademi Backup Success] File: ${meta.backupFile}, Platform: ${meta.platform}, Topics: ${meta.topicsCount}, Videos: ${meta.videosCount}, Size: ${meta.fileSize} bytes, Verified: ${isValid}`);
} catch (err) {
  console.error('[Osman Savaş Akademi Backup Error]:', err.message);
  process.exit(1);
}
