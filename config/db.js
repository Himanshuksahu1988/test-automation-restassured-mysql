let db = null;

module.exports = {
  setDb: (database) => { db = database; },
  getDb: () => db
};