function buildUserPrompt({ question, context }) {
  return [
    'Retrieved Context:',
    context,
    '',
    'User Question:',
    question,
  ].join('\n');
}

module.exports = {
  buildUserPrompt,
};