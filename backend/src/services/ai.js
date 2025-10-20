// Very small Naive Bayes style classifier using 'natural' library.
const natural = require('natural');
const classifier = new natural.BayesClassifier();
const samples = require('../../data/training_samples.json');

// Train at startup with the small curated dataset
for (const s of samples) {
  classifier.addDocument(s.text, s.category);
}
classifier.train();

const baseDuration = { Plumbing: 90, Electrical: 60, 'AC Repair': 120, 'Mobile Repair': 30, 'Laptop Repair': 45, Appliance: 75 };

function suggestCategory(text) {
  if (!text || !text.trim()) return 'General';
  try {
    return classifier.classify(text);
  } catch (e) {
    return 'General';
  }
}

function estimateDuration(category, description) {
  let dur = baseDuration[category] || 60;
  const desc = (description || '').toLowerCase();
  if (desc.includes('complex') || desc.includes('multiple') || desc.includes('major')) dur += 30;
  if (desc.includes('quick') || desc.includes('minor') || desc.includes('tight')) dur = Math.max(15, dur - 20);
  return dur;
}

module.exports = { suggestCategory, estimateDuration };