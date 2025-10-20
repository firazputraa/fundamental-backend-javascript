// migrations/..._create-table-playlists-songs.js

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
exports.up = (pgm) => {
  pgm.createTable("playlist_songs", {
    id: {
      type: "VARCHAR(50)",
      primaryKey: true,
    },
    // PERBAIKAN: Gunakan nama 'playlist_id' (tunggal)
    playlist_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: '"playlists"', // Foreign key sudah didefinisikan di sini
      onDelete: "cascade",
    },
    // PERBAIKAN: Gunakan nama 'song_id' (tunggal)
    song_id: {
      type: "VARCHAR(50)",
      notNull: true,
      references: '"songs"', // Foreign key sudah didefinisikan di sini
      onDelete: "cascade",
    },
  });

  // PERBAIKAN: Blok pgm.addConstraint dihapus karena sudah ditangani oleh 'references' di atas
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
exports.down = (pgm) => {
  pgm.dropTable("playlist_songs");
};
