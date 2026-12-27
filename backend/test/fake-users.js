// In-memory stand-in for User.find, so the controller can run without a database.
export function fakeFind(docs, calls = []) {
  return (filter) => {
    const call = { filter };
    calls.push(call);
    const query = {
      select: (fields) => ((call.select = fields), query),
      sort: (order) => ((call.sort = order), query),
      skip: (count) => ((call.skip = count), query),
      limit: (count) => ((call.limit = count), query),
      then: (resolve, reject) => Promise.resolve(run(docs, call)).then(resolve, reject),
    };
    return query;
  };
}

// Emulates projection, skip and limit. Documents are assumed to be in _id order already.
function run(docs, { select, skip = 0, limit }) {
  const page = docs.slice(skip, limit === undefined ? undefined : skip + limit);
  if (!select) return page;
  const keep = ["_id", ...select.split(" ")];
  return page.map((doc) => Object.fromEntries(keep.map((key) => [key, doc[key]])));
}

export function fakeResponse() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}
