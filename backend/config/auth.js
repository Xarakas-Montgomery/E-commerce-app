function ensureAuthenticated (req, res, next) {
  const authenticated = req.isAuthenticated(); 
    if (authenticated) {
      return next();
    }
    return res.status(401).json({ message: 'Unauthorized' });
};

module.exports = { ensureAuthenticated };