/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Contact: umutocgdr@gmail.com
 *
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under proprietary software license terms.
 * Any unauthorized reproduction, transfer, or distribution is strictly prohibited.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  createAkademiBackup,
  verifyAkademiBackupIntegrity,
  restoreAkademiFromBackup,
  LATEST_BACKUP_PATH,
  CHECKSUM_LOG_PATH
} from '../src/backupService.js';

test('Osman Savaş Akademi Backup: createAkademiBackup generates verified snapshot and checksums', () => {
  const meta = createAkademiBackup();
  assert.ok(meta.sha256, 'SHA256 must be present');
  assert.ok(meta.topicsCount > 0, 'Topics count must be greater than zero');
  assert.ok(meta.videosCount > 0, 'Videos count must be greater than zero');
  assert.ok(fs.existsSync(LATEST_BACKUP_PATH), 'Latest backup file must exist');
  assert.ok(fs.existsSync(CHECKSUM_LOG_PATH), 'Checksums log must exist');

  const content = fs.readFileSync(LATEST_BACKUP_PATH, 'utf-8');
  const computedHash = crypto.createHash('sha256').update(content).digest('hex');
  assert.strictEqual(computedHash, meta.sha256, 'SHA256 must match file content');
});

test('Osman Savaş Akademi Backup: verifyAkademiBackupIntegrity validates active backup file', () => {
  const isValid = verifyAkademiBackupIntegrity();
  assert.strictEqual(isValid, true, 'Backup integrity should be valid');
});

test('Osman Savaş Akademi Backup: restoreAkademiFromBackup parses and returns valid academy data', () => {
  const restored = restoreAkademiFromBackup();
  assert.ok(Array.isArray(restored.topics), 'Topics must be an array');
  assert.ok(restored.topics.length > 0, 'Topics must not be empty');
  assert.ok(Array.isArray(restored.videos), 'Videos must be an array');
  assert.ok(restored.videos.length > 0, 'Videos must not be empty');
});
