const axios = require('axios');

async function getTemplates() {
  const group = 'vnda%2Ftemplates';

  const params = {
    simple: true,
    order_by: 'path',
    sort: 'asc',
  };

  const response = await axios.get(
    `https://gitlab.com/api/v4/groups/${group}/projects`,
    { params }
  );

  return response.data.map((repository) => {
    return repository.path;
  });
}

module.exports = { getTemplates };
