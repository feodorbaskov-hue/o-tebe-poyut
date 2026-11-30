const {enabled,json} = require('./_order-core.cjs');
module.exports = function(req,res){
  if(req.method!=='GET') {res.setHeader('Allow','GET');return json(res,405,{enabled:false});}
  return json(res,200,{enabled:enabled()});
};
