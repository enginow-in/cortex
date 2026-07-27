import redis from "../../../shared/redis/redis.js";
import { getConversationHistory } from "./getConv.js";


export const getMemory =
async(conversationId)=>{

 const key =
 `conversation:${conversationId}`;

 const cached =
 await redis.get(key);

 if(cached){

  return JSON.parse(
   cached
  );

 }

 const messages =
 await getConversationHistory(
  conversationId
 );

 await redis.set(

  key,

  JSON.stringify(
   messages
  ),

  "EX",

  86400

 );

 return messages;

};


const MAX_MESSAGES = 20;
const TTL_SECONDS = 86400;

// Append a message atomically. The previous GET -> parse -> push -> SET cycle was
// a read-modify-write: two interleaved writes to the same conversation both read
// the same prior state and the second SET clobbered the first, silently dropping
// a message. Redis runs Lua scripts atomically and ships with cjson, so the whole
// decode-append-trim-encode-write happens as one indivisible unit on the key.
const APPEND_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
local messages = {}
if raw then messages = cjson.decode(raw) end
table.insert(messages, { role = ARGV[1], content = ARGV[2] })
local max = tonumber(ARGV[3])
while #messages > max do
  table.remove(messages, 1)
end
redis.call('SET', KEYS[1], cjson.encode(messages), 'EX', tonumber(ARGV[4]))
return #messages
`;

export const addMessage =
async(
 conversationId,
 role,
 content
)=>{

 const key =
 `conversation:${conversationId}`;

 await redis.eval(
  APPEND_SCRIPT,
  1,
  key,
  role,
  content,
  MAX_MESSAGES,
  TTL_SECONDS
 );

}