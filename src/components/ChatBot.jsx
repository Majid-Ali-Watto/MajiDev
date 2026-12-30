import { Fragment, Suspense, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Flex, IconButton, Stack, Text, useColorModeValue } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { flushSync } from "react-dom";
import { FaArrowDown, FaCommentDots, FaCompressAlt, FaEnvelope, FaExpandAlt, FaPlus, FaTimes } from "react-icons/fa";
import { API_URL } from "../config/apiUrl";
import useResumePicker from "../hooks/useResumePicker";
import useStarters from "../hooks/useStarters";
import { textDirection, withScore } from "../utils/chatText";
import { Answer, RichText } from "./ChatAnswer";
import { AnswerActions, ChatExport } from "./ChatCopy";
import ChatComposer from "./ChatComposer";
import ChatWelcome from "./ChatWelcome";
import ContactDraft from "./ContactDraft";
import JobMatch from "./JobMatch";

// Limits of the backend's ChatRequest (majidev-backend, backend/models/chat.py)
const MAX_LENGTH = 6000;
const MAX_MESSAGES = 7; // odd, so the conversation sent always starts with a question

// The site's accent gradient, dark enough for white text
const ACCENT = "linear(to-br, teal.600, purple.600)";
const appear = keyframes`from { opacity: 0; transform: translateY(12px); }`;
const bounce = keyframes`0%, 60%, 100% { opacity: 0.35; transform: none; } 30% { opacity: 1; transform: translateY(-3px); }`;
const reduceMotion = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };

// Sent before the job description a visitor pastes after "Match a job"
const JOB_MATCH = "Does Majid fit this job?\n\n";

// The chat survives a refresh, and the browser forgets it when the tab closes
const STORAGE_KEY = "chat";
function savedChat() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) ?? {};
  } catch {
    return {}; // storage unavailable
  }
}

const UNAVAILABLE = "I can't answer right now. Please try again later or use the Contact page.";

// How many messages this visitor can still send today; null when the backend can't say
async function fetchRemaining() {
  try {
    return (await (await fetch(`${API_URL}/chat/remaining`)).json()).remaining ?? null;
  } catch {
    return null;
  }
}

const post = (path, body, signal) => fetch(`${API_URL}${path}`, { signal, method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

// The latest messages, as the backend's ChatRequest takes them
const conversation = (messages) => ({ messages: messages.slice(-MAX_MESSAGES).map(({ role, content }) => ({ role, content })) });

async function checkResponse(response) {
  if (response.status === 429) throw new Error((await response.json()).detail); // the day's limit per visitor
  if (!response.ok) throw new Error(UNAVAILABLE);
}

// fetch itself fails with a TypeError when offline, or when Vercel's rate limit answers (without the CORS headers the browser
// needs to show it)
const explain = (err) => (err instanceof TypeError ? "Could not reach the assistant. Check your connection, or try again in a few minutes." : err.message);

// A message to Majid that the assistant writes from the conversation; counts as one of the day's messages
async function writeMessage(messages, onRemaining) {
  try {
    const response = await post("/chat/message", conversation(messages));
    await checkResponse(response);
    const { text, remaining } = await response.json();
    onRemaining(remaining);
    return text;
  } catch (err) {
    throw new Error(explain(err));
  }
}

// Resolves to the assistant's message; `onText` gets what has arrived so far, each time more does.
// The backend sends server-sent events: {"remaining"} messages for today, {"text"} for each piece, then {"done"} with
// questions to ask `next`, the answer's `sources` and the `id` to rate it by, or {"error"} if the answer breaks off.
async function ask(messages, onText, onRemaining, signal) {
  const response = await post("/chat", conversation(messages), signal);
  await checkResponse(response);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  let reply = "";
  for (;;) {
    const { done: closed, value } = await reader.read();
    if (closed) throw new Error(UNAVAILABLE); // cut off before {"done"}
    const events = (buffer + value).split("\n\n");
    buffer = events.pop();
    for (const event of events) {
      const { remaining, text, error, done, next, sources, id } = JSON.parse(event.slice("data: ".length));
      if (error) throw new Error(UNAVAILABLE);
      if (done) return { role: "assistant", content: reply.trimEnd(), next, sources, id };
      if (text) onText((reply += text));
      else onRemaining(remaining);
    }
  }
}

// An answer still being written, without the half of a link or **bold** that hasn't arrived yet
function closeMarkup(text) {
  const shown = text.replace(/\[[^\]\n]*(\](\([^)\n]*)?)?$/, "").replace(/\*+$/, "");
  return shown.split("**").length % 2 ? shown : `${shown}**`;
}

function Bubble({ role, children, ...box }) {
  const assistantBg = useColorModeValue("gray.100", "whiteAlpha.100");
  const mine = role === "user";
  return (
    <Box
      data-role={role}
      alignSelf={mine ? "flex-end" : "flex-start"}
      maxW={mine ? "85%" : "95%"}
      px={3.5}
      py={2.5}
      borderRadius="2xl"
      borderBottomRightRadius={mine ? "sm" : undefined}
      borderBottomLeftRadius={mine ? undefined : "sm"}
      bg={mine ? "teal.600" : assistantBg}
      color={mine ? "white" : undefined}
      fontSize="sm"
      lineHeight="1.6"
      whiteSpace="pre-wrap"
      overflowWrap="anywhere"
      {...box}
    >
      {children}
    </Box>
  );
}
Bubble.propTypes = { role: PropTypes.string, children: PropTypes.node.isRequired };

// A visitor's message; a long one, such as a pasted job description, is folded so the answer stays in view
function Question({ text }) {
  const [isUnfolded, setIsUnfolded] = useState(false);
  const isLong = text.length > 320 || text.split("\n").length > 6;
  return (
    <>
      <Box noOfLines={isLong && !isUnfolded ? 5 : undefined}>{text}</Box>
      {isLong && (
        <Button mt={1} size="xs" variant="link" color="inherit" textDecoration="underline" aria-expanded={isUnfolded} onClick={() => setIsUnfolded(!isUnfolded)}>
          {isUnfolded ? "Show less" : "Show all"}
        </Button>
      )}
    </>
  );
}
Question.propTypes = { text: PropTypes.string.isRequired };

function Typing() {
  const [isSlow, setIsSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 8000); // a busy model is given up after 15 seconds, then the next one tries
    return () => clearTimeout(timer);
  }, []);
  return (
    <Bubble role="assistant">
      <Flex role="status" gap={1.5} align="center">
        {[0, 1, 2].map((i) => (
          <Box key={i} boxSize="6px" borderRadius="full" bg="teal.400" animation={`${bounce} 1.2s ${i * 0.15}s infinite`} sx={reduceMotion} />
        ))}
        <Box as="span" ml={1} fontSize="xs" opacity={0.7}>
          {isSlow ? "Still working on it…" : "Looking through Majid's work…"}
        </Box>
      </Flex>
    </Bubble>
  );
}

// The small buttons to tap in the chat; as wide as their text
const CHIP = { size: "xs", variant: "outline", h: "auto", minH: 7, px: 2.5, py: 1, borderRadius: "2xl", fontWeight: "500", lineHeight: "1.4", whiteSpace: "normal", textAlign: "start" };

const MAX_NEXT = 3;

// Suggested questions not asked yet, for an answer that comes with none of its own
function MoreStarters({ asked, onPick }) {
  return useStarters()
    .filter(({ question }) => !asked.includes(question))
    .slice(0, MAX_NEXT)
    .map((starter) => (
      <Button key={starter.question} {...CHIP} onClick={() => onPick(starter)}>
        {starter.question}
      </Button>
    ));
}
MoreStarters.propTypes = { asked: PropTypes.arrayOf(PropTypes.string).isRequired, onPick: PropTypes.func.isRequired };

// Under the latest answer: what to ask next, and a way to reach Majid
function NextSteps({ questions, asked, onAsk, onPick, onContact }) {
  return (
    <Flex wrap="wrap" gap={1.5} pt={1}>
      {questions.map((question) => (
        <Button key={question} {...CHIP} dir="auto" onClick={() => onAsk(question)}>
          {question}
        </Button>
      ))}
      {!questions.length && (
        <Suspense fallback={null}>
          <MoreStarters asked={asked} onPick={onPick} />
        </Suspense>
      )}
      <Button {...CHIP} variant="solid" colorScheme="teal" leftIcon={<FaEnvelope />} onClick={onContact}>
        Message Majid
      </Button>
    </Flex>
  );
}
NextSteps.propTypes = {
  questions: PropTypes.arrayOf(PropTypes.string).isRequired,
  asked: PropTypes.arrayOf(PropTypes.string).isRequired,
  onAsk: PropTypes.func.isRequired,
  onPick: PropTypes.func.isRequired,
  onContact: PropTypes.func.isRequired,
};

// Floating assistant that answers questions about the portfolio through majidev-backend's POST /chat
export default function ChatBot() {
  const [saved] = useState(savedChat);
  const [isOpen, setIsOpen] = useState(saved.isOpen ?? false);
  const [messages, setMessages] = useState(saved.messages ?? []);
  const [draft, setDraft] = useState(saved.draft ?? "");
  const [isJob, setIsJob] = useState(saved.isJob ?? false); // the draft is a job description to match
  const [isWide, setIsWide] = useState(saved.isWide ?? false);
  const [isAtEnd, setIsAtEnd] = useState(true); // the end of the conversation is in view
  const [error, setError] = useState("");
  const [isWaiting, setIsWaiting] = useState(false);
  const [remaining, setRemaining] = useState(null);
  const [contactDraft, setContactDraft] = useState(null); // the promise of a message to Majid, while its dialog is open
  const input = useRef(null);
  const list = useRef(null);
  const launcher = useRef(null);
  const answering = useRef(null); // the AbortController of the answer being written
  const isPlaced = useRef(false); // the latest question is at the top of the list
  const openResumePicker = useResumePicker();
  const panelBg = useColorModeValue("white", "gray.800");
  const scrollbar = useColorModeValue("gray.300", "whiteAlpha.300");

  useEffect(() => {
    if (isOpen) fetchRemaining().then(setRemaining);
  }, [isOpen]);

  // Not on a touch screen, where the keyboard would cover the suggestions
  useEffect(() => {
    if (isOpen && window.matchMedia("(hover: hover)").matches) input.current.focus();
  }, [isOpen]);

  // The latest question goes to the top, so a long answer is read from its start. It gets there as the answer grows below
  // it; after that the visitor scrolls freely while the rest arrives.
  const asked = messages.filter(({ role }) => role === "user").map(({ content }) => content);
  useEffect(() => {
    isPlaced.current = false;
  }, [asked.length, isOpen]);
  const checkEnd = () => {
    const { scrollHeight, scrollTop, clientHeight } = list.current;
    setIsAtEnd(scrollHeight - scrollTop - clientHeight < 60);
  };
  useEffect(() => {
    if (!isOpen) return;
    if (!isPlaced.current) {
      const latest = [...list.current.querySelectorAll("[data-role=user]")].at(-1);
      const top = latest ? latest.offsetTop - 16 : 0;
      list.current.scrollTop = top;
      isPlaced.current = list.current.scrollTop >= top - 1;
    }
    checkEnd();
  }, [messages, isWaiting, isOpen, isWide]);

  useEffect(() => {
    if (isWaiting) return; // a refresh now brings the unanswered question back in the box
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ isOpen, isWide, messages, draft, isJob }));
    } catch {
      /* storage unavailable */
    }
  }, [isOpen, isWide, messages, draft, isJob, isWaiting]);

  const focusInput = () => window.matchMedia("(hover: hover)").matches && input.current.focus(); // the button pressed is gone

  const send = async (text, job = false) => {
    if (!text.trim() || isWaiting) return;
    const content = ((job ? JOB_MATCH : "") + text.trim()).slice(0, MAX_LENGTH);
    const sent = [...messages, { role: "user", content }];
    const show = (answer) => setMessages((all) => [...all.slice(0, sent.length), answer]); // keeps a rating given meanwhile
    const { signal } = (answering.current = new AbortController());
    let written = "";
    setMessages(sent);
    setDraft("");
    setIsJob(false);
    setError("");
    setIsWaiting(true);
    try {
      const onText = (all) => {
        written = closeMarkup(all).trimEnd();
        show({ role: "assistant", content: written });
      };
      show(await ask(sent, onText, setRemaining, signal));
    } catch (err) {
      if (signal.aborted && written) return show({ role: "assistant", content: written, stopped: true });
      // Back into the box, so a retry needs no retyping
      setMessages((all) => all.slice(0, messages.length));
      setDraft(text);
      setIsJob(job);
      if (!signal.aborted) setError(explain(err));
      fetchRemaining().then(setRemaining); // a failed message may have counted
    } finally {
      setIsWaiting(false);
    }
  };

  const askNext = (question) => {
    send(question);
    focusInput();
  };

  const rate = (index, good) => {
    const set = (rating) => setMessages((all) => all.map((message, i) => (i === index ? { ...message, rating } : message)));
    const { id, rating } = messages[index];
    set(good);
    post("/chat/rate", { id, good }).then(
      (response) => response.ok || set(rating),
      () => set(rating),
    );
  };

  const showStarter = ({ question, answer }) => {
    setMessages((all) => [...all, { role: "user", content: question }, { role: "assistant", content: answer }]);
    setError("");
    focusInput();
  };
  const restart = () => {
    setMessages([]);
    setError("");
    focusInput();
  };
  const startJobMatch = () => {
    setIsJob(true);
    input.current.focus();
  };
  const scrollToEnd = () => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current.scrollTo({ top: list.current.scrollHeight, behavior: isStill ? "auto" : "smooth" });
  };
  const close = () => {
    flushSync(() => setIsOpen(false));
    launcher.current.focus();
  };
  // On a phone the panel covers the page a link opens
  const closeOnPhone = () => window.innerWidth < 480 && close();

  if (!isOpen) {
    return (
      <Button
        ref={launcher}
        aria-label="Ask about Majid"
        position="fixed"
        bottom="0.75rem"
        right="4rem"
        zIndex="10"
        h={10}
        px={{ base: 3, md: 4 }}
        gap={2}
        borderRadius="full"
        fontSize="sm"
        color="white"
        bgGradient={ACCENT}
        shadow="lg"
        transition="transform 0.2s ease, box-shadow 0.2s ease"
        _hover={{ transform: "translateY(-2px)", shadow: "xl" }}
        _active={{ transform: "none" }}
        onClick={() => setIsOpen(true)}
      >
        <FaCommentDots />
        <Box as="span" display={{ base: "none", md: "inline" }}>
          Ask about Majid
        </Box>
      </Button>
    );
  }

  return (
    <>
      <Flex
        role="dialog"
        aria-label="Ask about Majid"
        onKeyDown={(e) => e.key === "Escape" && close()}
        direction="column"
        position="fixed"
        zIndex="1200"
        // Below the header and above the theme button; on a phone it takes the whole screen
        inset={{ base: 0, sm: "auto 1rem 4rem auto" }}
        w={{ sm: isWide ? "min(48rem, calc(100vw - 2rem))" : "26rem" }}
        h={{ base: "100dvh", sm: isWide ? "calc(100dvh - 9rem)" : "min(42rem, calc(100dvh - 9rem))" }}
        bg={panelBg}
        borderWidth={{ sm: "1px" }}
        borderRadius={{ sm: "2xl" }}
        shadow="2xl"
        overflow="hidden"
        animation={`${appear} 0.2s ease-out`}
        sx={reduceMotion}
      >
        <Flex align="center" gap={1} pl={4} pr={2} py={2.5} borderBottomWidth="1px">
          <Flex boxSize={9} mr={2} flexShrink={0} align="center" justify="center" borderRadius="full" color="white" bgGradient={ACCENT}>
            <FaCommentDots />
          </Flex>
          <Box flex="1" minW={0} lineHeight="1.3">
            <Text fontSize="sm" fontWeight="700" textAlign="left" noOfLines={1}>
              Ask about Majid
            </Text>
            <Text fontSize="xs" opacity={0.7} textAlign="left" noOfLines={1} title={remaining === null ? undefined : "Messages left today"}>
              {remaining === null ? "AI assistant" : `AI · ${remaining} ${remaining === 1 ? "message" : "messages"} left`}
            </Text>
          </Box>
          {messages.length > 0 && (
            <>
              <ChatExport messages={messages} isDisabled={isWaiting} />
              <IconButton icon={<FaPlus />} aria-label="New chat" title="New chat" size="sm" variant="ghost" isRound onClick={restart} isDisabled={isWaiting} />
            </>
          )}
          <IconButton
            display={{ base: "none", sm: "inline-flex" }}
            icon={isWide ? <FaCompressAlt /> : <FaExpandAlt />}
            aria-label={isWide ? "Make smaller" : "Make bigger"}
            title={isWide ? "Make smaller" : "Make bigger"}
            size="sm"
            variant="ghost"
            isRound
            onClick={() => setIsWide(!isWide)}
          />
          <IconButton icon={<FaTimes />} aria-label="Close chat" title="Close chat" size="sm" variant="ghost" isRound onClick={close} />
        </Flex>

        <Box position="relative" flex="1" minH={0}>
          <Stack
            ref={list}
            position="relative"
            h="100%"
            overflowY="auto"
            overscrollBehavior="contain"
            p={4}
            spacing={3}
            aria-live="polite"
            aria-busy={isWaiting}
            onScroll={checkEnd}
            sx={{ "&::-webkit-scrollbar-thumb": { bg: scrollbar } }}
          >
            {!messages.length && <ChatWelcome onMatchJob={startJobMatch} onResume={openResumePicker} onPick={showStarter} />}
            {messages.map((message, i) => {
              const { role, content, next = [], sources = [], id, rating, stopped } = message;
              const isLatest = i === messages.length - 1;
              if (role === "user") {
                return (
                  <Bubble key={i} role={role} dir={textDirection(content)} mt={i && 3}>
                    <Question text={content} />
                  </Bubble>
                );
              }
              return (
                <Fragment key={i}>
                  <Bubble role={role} dir={textDirection(content)}>
                    <Answer text={content} onNavigate={closeOnPhone} />
                  </Bubble>
                  {!(isWaiting && isLatest) && (
                    <>
                      {stopped ? (
                        <Text px={2} fontSize="xs" textAlign="left" opacity={0.7}>
                          You stopped this answer.
                        </Text>
                      ) : (
                        <JobMatch answer={content} job={messages[i - 1].content} />
                      )}
                      {sources.length > 0 && (
                        <Text mt={-1} px={2} fontSize="xs" textAlign="left">
                          Sources: <RichText text={sources.map(({ name, url }) => (url ? `[${name}](${url})` : name)).join(", ")} onNavigate={closeOnPhone} />
                        </Text>
                      )}
                      <AnswerActions text={withScore(message)} rating={rating} onRate={id ? (good) => rate(i, good) : undefined} />
                      {isLatest && (
                        <NextSteps
                          questions={remaining === 0 ? [] : next}
                          asked={asked}
                          onAsk={askNext}
                          onPick={showStarter}
                          onContact={() => setContactDraft(writeMessage(messages, setRemaining))}
                        />
                      )}
                    </>
                  )}
                </Fragment>
              );
            })}
            {isWaiting && messages.at(-1).role === "user" && <Typing />}
          </Stack>
          {!isAtEnd && messages.length > 0 && (
            <IconButton
              icon={<FaArrowDown />}
              aria-label="Go to the end"
              title="Go to the end"
              position="absolute"
              bottom={3}
              right={4}
              size="sm"
              isRound
              variant="outline"
              bg={panelBg}
              shadow="md"
              onClick={scrollToEnd}
            />
          )}
        </Box>

        <ChatComposer
          inputRef={input}
          draft={draft}
          onDraft={setDraft}
          maxLength={MAX_LENGTH - (isJob ? JOB_MATCH.length : 0)}
          isJob={isJob}
          onLeaveJob={() => {
            setIsJob(false);
            input.current.focus();
          }}
          isWaiting={isWaiting}
          onSend={() => {
            send(draft, isJob);
            focusInput();
          }}
          onStop={() => {
            answering.current.abort();
            focusInput();
          }}
          error={error}
          isUsedUp={remaining === 0 && !isWaiting}
          isNew={!messages.length}
          isWide={isWide}
          onNavigate={closeOnPhone}
        />
      </Flex>
      {/* Outside the panel, so that Escape closes only the dialog */}
      {contactDraft && <ContactDraft draft={contactDraft} onClose={() => setContactDraft(null)} />}
    </>
  );
}
