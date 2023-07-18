const axios = require('axios');

async function getTemplates() {
  const group = 'vnda%2Ftemplates';

  const params = {
    simple: true,
    order_by: 'path',
    sort: 'asc',
  };

  let response = await axios.get(
    `https://gitlab.com/api/v4/groups/${group}/projects`,
    { params }
  );

  let responseArray = response.data.filter((resp)=> {
    return !resp.name.includes('basic');
  })

  response.data = null;
  response.data = responseArray;

  return response.data.map((repository) => {
    return repository.path;
  });
}

module.exports = { getTemplates };
