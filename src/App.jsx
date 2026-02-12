import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#0a0b0f",
  bgCard: "#12141c",
  relay: "#e6007a",
  relayGlow: "rgba(230, 0, 122, 0.3)",
  paraA: "#00b2ff",
  paraB: "#00d4aa",
  paraC: "#f5a623",
  validator: "#c850ff",
  collator: "#ff6b6b",
  fisherman: "#ffd93d",
  nominator: "#7bed9f",
  text: "#e8e6f0",
  textDim: "#8b8a97",
  accent: "#e6007a",
  border: "rgba(255,255,255,0.06)",
  glass: "rgba(255,255,255,0.03)",
};

const INFO = {
  relay: {
    icon: "⛓️",
    title: "Relay Chain",
    subtitle: "The Central Nervous System",
    color: COLORS.relay,
    description:
      "The relay chain is the heart of Polkadot. It doesn't run apps or smart contracts itself — it just coordinates everything else. Think of it as a massive shopping centre building. The individual shops (parachains) do the actual business, but the building provides security, shared infrastructure, and a way for shops to communicate.",
    keyPoints: [
      "Records the final state of all parachains",
      "Routes messages between parachains",
      "Manages the validator set",
      "Single source of truth everyone agrees on",
    ],
    analogy:
      "🏢 Like the shopping centre building itself — it doesn't sell anything, but without it, none of the shops could operate safely.",
  },
  paraA: {
    icon: "🔗",
    title: "Parachain A (e.g. Acala — DeFi)",
    subtitle: "An Independent Blockchain",
    color: COLORS.paraA,
    description:
      "A parachain is an individual blockchain that plugs into Polkadot. Each parachain is completely independent — it has its own rules, its own token, its own users. Parachain A might be a DeFi chain like Acala where people lend and borrow crypto. It runs in parallel with all other parachains.",
    keyPoints: [
      "Has its own rules, fees, and governance",
      "Runs in parallel with other parachains",
      "Benefits from the relay chain's shared security",
      "Can send messages to other parachains",
    ],
    analogy:
      "🏪 Like an individual shop in the shopping centre — it runs its own business but benefits from the centre's security system.",
  },
  paraB: {
    icon: "🔗",
    title: "Parachain B (e.g. Moonbeam — Smart Contracts)",
    subtitle: "Another Independent Blockchain",
    color: COLORS.paraB,
    description:
      "This is a different parachain with completely different rules. Maybe it's Moonbeam, which lets people run Ethereum-style apps on Polkadot. The beauty of Polkadot is that Parachain A and Parachain B can be totally different technologies, yet still communicate with each other securely.",
    keyPoints: [
      "Can have completely different technology to Parachain A",
      "Receives cross-chain messages via the relay chain",
      "Has its own collators building its blocks",
      "Shares Polkadot's pooled security",
    ],
    analogy:
      "🏬 Like a different shop in the same centre — maybe a food shop next to a clothes shop. Totally different business, same security.",
  },
  validators: {
    icon: "✅",
    title: "Validators",
    subtitle: "The Security Inspectors",
    color: COLORS.validator,
    description:
      "Validators are the most important role in Polkadot. They check that parachain blocks are valid and help seal the relay chain. Each block, they get randomly assigned to different parachains — so they can't be bribed in advance. They put up a massive bond (deposit) that they lose if they cheat.",
    keyPoints: [
      "Randomly assigned to check different parachains each block",
      "Must put up a large bond (deposit) as collateral",
      "Earn rewards for honest work",
      "Lose their entire bond if caught cheating",
    ],
    analogy:
      "🔍 Like security inspectors who are randomly assigned to check different shops each day. They have a huge personal deposit at stake.",
  },
  collatorA: {
    icon: "🏗️",
    title: "Collator (for Parachain A)",
    subtitle: "The Shop Manager",
    color: COLORS.collator,
    description:
      "Collators are specialists who maintain a full copy of ONE specific parachain. They collect user transactions, bundle them into a proposed block, and submit it to the validators for checking. They earn transaction fees for their work. Think of them as the shop managers who know every detail of their own shop.",
    keyPoints: [
      "Maintains a full copy of their specific parachain",
      "Collects transactions and builds block candidates",
      "Submits blocks with proof-of-validity to validators",
      "Earns transaction fees from included transactions",
    ],
    analogy:
      "📋 Like a shop manager who prepares the daily summary for the security inspectors. They know their shop inside-out.",
  },
  fisherman: {
    icon: "🎣",
    title: "Fisherman",
    subtitle: "The Mystery Shopper / Bounty Hunter",
    color: COLORS.fisherman,
    description:
      "Fishermen are independent bounty hunters who monitor the network for fraud. They don't participate in building blocks — they just watch and verify. If they catch a validator approving an invalid block, they submit proof and receive a large reward from the cheater's confiscated bond. Their existence keeps everyone else honest.",
    keyPoints: [
      "Independent monitors — not part of block production",
      "Need minimal resources — can run from a home computer",
      "Post a small bond to prevent spam reports",
      "Earn large bounties for catching validator fraud",
    ],
    analogy:
      "🕵️ Like a mystery shopper — nobody knows who they are, they could be anywhere, and catching fraud pays extremely well.",
  },
  nominator: {
    icon: "💰",
    title: "Nominator",
    subtitle: "The Silent Investor",
    color: COLORS.nominator,
    description:
      "Nominators are token holders who back validators they trust with their own stake. They don't run any infrastructure — they just choose who to trust and put money behind that choice. If the validator does well, the nominator earns rewards. If the validator cheats, the nominator loses money too.",
    keyPoints: [
      "Delegates tokens to trusted validators",
      "Shares in the validator's rewards (and punishments)",
      "No technical skills needed — just good judgement",
      "Can spread stake across multiple validators for safety",
    ],
    analogy:
      "💼 Like a silent investor who backs a security firm. You don't do the inspections, but you profit when your team performs well.",
  },
  egress: {
    icon: "📤",
    title: "Egress Queue (Outbox)",
    subtitle: "Messages Waiting to Leave",
    color: COLORS.paraA,
    description:
      "When a parachain needs to send a message to another parachain, it places that message in its egress queue — essentially an outbox. The relay chain validators then pick up these messages and route them to the correct destination parachain's ingress queue (inbox).",
    keyPoints: [
      "Each parachain has its own outbox",
      "Messages are structured as FIFO (first in, first out) queues",
      "Validators route messages from outbox to destination inbox",
      "Prevents spam through saturation limits",
    ],
    analogy:
      "📮 Like the outgoing mail tray at a shop — packages waiting to be picked up and delivered to other shops.",
  },
  ingress: {
    icon: "📥",
    title: "Ingress Queue (Inbox)",
    subtitle: "Incoming Messages to Process",
    color: COLORS.paraB,
    description:
      "The ingress queue is a parachain's inbox — messages that have arrived from other parachains via the relay chain. The parachain processes these incoming messages as part of its normal block production. If the inbox gets too full, the chain is marked 'saturated' and no more messages are sent to it until it catches up.",
    keyPoints: [
      "Receives messages routed from other parachains",
      "Processed by collators as part of block building",
      "Has a maximum size to prevent spam/overload",
      "If saturated, no new messages are delivered until cleared",
    ],
    analogy:
      "📬 Like the incoming mail tray at a shop — packages from other shops waiting to be unpacked and processed.",
  },
  bridge: {
    icon: "🌉",
    title: "Bridge to Ethereum",
    subtitle: "Connecting to External Networks",
    color: "#627eea",
    description:
      "A bridge is a special mechanism that connects Polkadot to external blockchains like Ethereum. Since Ethereum isn't a Polkadot parachain, it needs a translator — a 'virtual parachain' that watches Ethereum and relays information back to Polkadot (and vice versa). This allows cross-network transactions without trusting any middleman.",
    keyPoints: [
      "Creates a 'virtual parachain' representing Ethereum",
      "Allows transactions to flow between the two networks",
      "Uses special verification (SPV proofs, validator signatures)",
      "Less tightly integrated than a native parachain",
    ],
    analogy:
      "🏛️ Like an embassy — a Polkadot outpost on the border with Ethereum that translates and facilitates communication between the two.",
  },
  transaction: {
    icon: "💸",
    title: "Cross-Chain Transaction",
    subtitle: "A Message Travelling Between Parachains",
    color: "#ff9f43",
    description:
      "This is the flow of a transaction from one parachain to another. For example: Alice on Parachain A sends 100 tokens to Bob on Parachain B. The transaction goes through Alice's collator → validators verify it → relay chain routes it → Bob's parachain receives it. The whole process is trustless — no middleman needed.",
    keyPoints: [
      "Fully asynchronous — no waiting for a response",
      "Routed through the relay chain by validators",
      "Uses egress/ingress queues for delivery",
      "As secure as the relay chain itself",
    ],
    analogy:
      "📦 Like sending a package between shops via the shopping centre's internal mail system — guaranteed delivery, no trust needed.",
  },
};

const SCENARIO_STEPS = [
  {
    id: "start",
    label: "Alice submits transaction",
    description: 'Alice on Parachain A wants to send 100 tokens to Bob on Parachain B. She submits the transaction: "Send 100 DOT to Bob on Parachain B."',
    highlight: ["paraA"],
    particleFrom: null,
    particleTo: null,
  },
  {
    id: "collator",
    label: "Collator builds block",
    description: "The Collator for Parachain A picks up Alice's transaction along with hundreds of others. They bundle them into a block candidate, verify Alice has enough tokens, and prepare a proof of validity.",
    highlight: ["collatorA", "paraA"],
    particleFrom: "paraA",
    particleTo: "collatorA",
  },
  {
    id: "submit",
    label: "Block submitted to Validators",
    description: "The Collator sends the block candidate to the validators randomly assigned to Parachain A. The block includes Alice's cross-chain message in the egress (outbox) queue.",
    highlight: ["collatorA", "validators"],
    particleFrom: "collatorA",
    particleTo: "validators",
  },
  {
    id: "validate",
    label: "Validators verify the block",
    description: "Each assigned validator independently checks: Does Alice actually have 100 tokens? Are all transactions valid? Is the proof correct? At least ⅔ must agree it's valid before signing off.",
    highlight: ["validators"],
    particleFrom: null,
    particleTo: null,
  },
  {
    id: "relay",
    label: "Sealed into Relay Chain",
    description: "The validated parachain block is sealed into the relay chain. Alice's cross-chain message is now recorded as needing to be delivered to Parachain B. The relay chain routes it from the egress queue to Parachain B's ingress queue.",
    highlight: ["validators", "relay"],
    particleFrom: "validators",
    particleTo: "relay",
  },
  {
    id: "route",
    label: "Message routed to Parachain B",
    description: "The relay chain moves Alice's message from Parachain A's outbox to Parachain B's inbox (ingress queue). It's now waiting to be processed by Parachain B's collator.",
    highlight: ["relay", "paraB"],
    particleFrom: "relay",
    particleTo: "paraB",
  },
  {
    id: "receive",
    label: "Bob receives tokens",
    description: "Parachain B's collator processes the incoming message and credits 100 tokens to Bob's account. The transaction is complete — trustlessly, with no middleman. Meanwhile, fishermen are watching the whole process for any fraud.",
    highlight: ["paraB", "fisherman"],
    particleFrom: null,
    particleTo: null,
  },
];

function PulsingDot({ x, y, color, size = 8, delay = 0 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={size} fill={color} opacity="0.15">
        <animate
          attributeName="r"
          values={`${size};${size + 12};${size}`}
          dur="3s"
          begin={`${delay}s`}
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.15;0.05;0.15"
          dur="3s"
          begin={`${delay}s`}
          repeatCount="indefinite"
        />
      </circle>
      <circle cx={x} cy={y} r={size * 0.6} fill={color} opacity="0.7" />
    </g>
  );
}

function AnimatedParticle({ fromPos, toPos, color, duration = 2 }) {
  if (!fromPos || !toPos) return null;
  return (
    <circle r="5" fill={color} opacity="0.9">
      <animate
        attributeName="cx"
        from={fromPos.x}
        to={toPos.x}
        dur={`${duration}s`}
        repeatCount="indefinite"
      />
      <animate
        attributeName="cy"
        from={fromPos.y}
        to={toPos.y}
        dur={`${duration}s`}
        repeatCount="indefinite"
      />
      <animate
        attributeName="opacity"
        values="0;1;1;0"
        dur={`${duration}s`}
        repeatCount="indefinite"
      />
      <animate
        attributeName="r"
        values="3;5;5;3"
        dur={`${duration}s`}
        repeatCount="indefinite"
      />
    </circle>
  );
}

function NetworkDiagram({ onSelect, activeStep, highlighted }) {
  const positions = {
    relay: { x: 400, y: 300 },
    paraA: { x: 100, y: 160 },
    paraB: { x: 700, y: 160 },
    paraC: { x: 100, y: 440 },
    validators: { x: 400, y: 145 },
    collatorA: { x: 210, y: 240 },
    collatorB: { x: 590, y: 240 },
    fisherman: { x: 650, y: 440 },
    nominator: { x: 400, y: 490 },
    bridge: { x: 280, y: 490 },
    ethereum: { x: 150, y: 540 },
  };

  const isHighlighted = (id) => highlighted.includes(id);

  const step = SCENARIO_STEPS[activeStep];
  const particleFrom = step?.particleFrom ? positions[step.particleFrom] : null;
  const particleTo = step?.particleTo ? positions[step.particleTo] : null;

  const connectionStyle = (from, to, color, dashed = false) => (
    <line
      x1={positions[from].x}
      y1={positions[from].y}
      x2={positions[to].x}
      y2={positions[to].y}
      stroke={color}
      strokeWidth="1.5"
      strokeDasharray={dashed ? "6,4" : "none"}
      opacity="0.2"
    />
  );

  return (
    <svg viewBox="0 0 800 580" style={{ width: "100%", height: "auto" }}>
      <defs>
        <radialGradient id="relayGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COLORS.relay} stopOpacity="0.15" />
          <stop offset="100%" stopColor={COLORS.relay} stopOpacity="0" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glowStrong">
          <feGaussianBlur stdDeviation="6" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {connectionStyle("paraA", "collatorA", COLORS.paraA)}
      {connectionStyle("collatorA", "validators", COLORS.validator)}
      {connectionStyle("paraB", "collatorB", COLORS.paraB)}
      {connectionStyle("collatorB", "validators", COLORS.validator)}
      {connectionStyle("validators", "relay", COLORS.relay)}
      {connectionStyle("relay", "paraA", COLORS.paraA)}
      {connectionStyle("relay", "paraB", COLORS.paraB)}
      {connectionStyle("relay", "paraC", COLORS.paraA)}
      {connectionStyle("nominator", "validators", COLORS.nominator)}
      {connectionStyle("fisherman", "relay", COLORS.fisherman, true)}
      {connectionStyle("bridge", "relay", "#627eea", true)}
      {connectionStyle("bridge", "ethereum", "#627eea", true)}
      {connectionStyle("paraC", "relay", COLORS.paraC)}

      <circle
        cx={positions.relay.x}
        cy={positions.relay.y}
        r="120"
        fill="url(#relayGlow)"
      />

      {particleFrom && particleTo && (
        <>
          <AnimatedParticle
            fromPos={particleFrom}
            toPos={particleTo}
            color={COLORS.relay}
            duration={1.5}
          />
          <AnimatedParticle
            fromPos={{
              x: particleFrom.x + 5,
              y: particleFrom.y + 3,
            }}
            toPos={{
              x: particleTo.x + 5,
              y: particleTo.y + 3,
            }}
            color={COLORS.accent}
            duration={1.8}
          />
        </>
      )}

      {/* Relay Chain */}
      <g
        onClick={() => onSelect("relay")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("relay") ? "url(#glowStrong)" : undefined}
      >
        <circle
          cx={positions.relay.x}
          cy={positions.relay.y}
          r="52"
          fill={COLORS.bgCard}
          stroke={COLORS.relay}
          strokeWidth={isHighlighted("relay") ? "3" : "1.5"}
          opacity={isHighlighted("relay") ? 1 : 0.8}
        />
        <PulsingDot
          x={positions.relay.x}
          y={positions.relay.y}
          color={COLORS.relay}
          size={52}
          delay={0}
        />
        <text
          x={positions.relay.x}
          y={positions.relay.y - 8}
          textAnchor="middle"
          fill={COLORS.text}
          fontSize="12"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          RELAY
        </text>
        <text
          x={positions.relay.x}
          y={positions.relay.y + 10}
          textAnchor="middle"
          fill={COLORS.text}
          fontSize="12"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          CHAIN
        </text>
      </g>

      {/* Parachain A */}
      <g
        onClick={() => onSelect("paraA")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("paraA") ? "url(#glowStrong)" : undefined}
      >
        <rect
          x={positions.paraA.x - 55}
          y={positions.paraA.y - 30}
          width="110"
          height="60"
          rx="12"
          fill={COLORS.bgCard}
          stroke={COLORS.paraA}
          strokeWidth={isHighlighted("paraA") ? "2.5" : "1"}
          opacity={isHighlighted("paraA") ? 1 : 0.7}
        />
        <text
          x={positions.paraA.x}
          y={positions.paraA.y - 6}
          textAnchor="middle"
          fill={COLORS.paraA}
          fontSize="10"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          PARACHAIN A
        </text>
        <text
          x={positions.paraA.x}
          y={positions.paraA.y + 12}
          textAnchor="middle"
          fill={COLORS.textDim}
          fontSize="9"
          fontFamily="'JetBrains Mono', monospace"
        >
          DeFi (Acala)
        </text>
      </g>

      {/* Parachain B */}
      <g
        onClick={() => onSelect("paraB")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("paraB") ? "url(#glowStrong)" : undefined}
      >
        <rect
          x={positions.paraB.x - 55}
          y={positions.paraB.y - 30}
          width="110"
          height="60"
          rx="12"
          fill={COLORS.bgCard}
          stroke={COLORS.paraB}
          strokeWidth={isHighlighted("paraB") ? "2.5" : "1"}
          opacity={isHighlighted("paraB") ? 1 : 0.7}
        />
        <text
          x={positions.paraB.x}
          y={positions.paraB.y - 6}
          textAnchor="middle"
          fill={COLORS.paraB}
          fontSize="10"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          PARACHAIN B
        </text>
        <text
          x={positions.paraB.x}
          y={positions.paraB.y + 12}
          textAnchor="middle"
          fill={COLORS.textDim}
          fontSize="9"
          fontFamily="'JetBrains Mono', monospace"
        >
          Smart Contracts
        </text>
      </g>

      {/* Parachain C */}
      <g
        onClick={() => onSelect("paraA")}
        style={{ cursor: "pointer" }}
      >
        <rect
          x={positions.paraC.x - 55}
          y={positions.paraC.y - 30}
          width="110"
          height="60"
          rx="12"
          fill={COLORS.bgCard}
          stroke={COLORS.paraC}
          strokeWidth="1"
          opacity="0.7"
        />
        <text
          x={positions.paraC.x}
          y={positions.paraC.y - 6}
          textAnchor="middle"
          fill={COLORS.paraC}
          fontSize="10"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          PARACHAIN C
        </text>
        <text
          x={positions.paraC.x}
          y={positions.paraC.y + 12}
          textAnchor="middle"
          fill={COLORS.textDim}
          fontSize="9"
          fontFamily="'JetBrains Mono', monospace"
        >
          Privacy Chain
        </text>
      </g>

      {/* Validators */}
      <g
        onClick={() => onSelect("validators")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("validators") ? "url(#glowStrong)" : undefined}
      >
        <rect
          x={positions.validators.x - 70}
          y={positions.validators.y - 26}
          width="140"
          height="52"
          rx="26"
          fill={COLORS.bgCard}
          stroke={COLORS.validator}
          strokeWidth={isHighlighted("validators") ? "2.5" : "1"}
          opacity={isHighlighted("validators") ? 1 : 0.7}
        />
        {[-24, -8, 8, 24].map((offset, i) => (
          <circle
            key={i}
            cx={positions.validators.x + offset}
            cy={positions.validators.y - 4}
            r="7"
            fill={[COLORS.paraA, COLORS.paraB, COLORS.paraA, COLORS.paraB][i]}
            opacity="0.6"
          />
        ))}
        <text
          x={positions.validators.x}
          y={positions.validators.y + 18}
          textAnchor="middle"
          fill={COLORS.validator}
          fontSize="9"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          VALIDATORS
        </text>
      </g>

      {/* Collator A */}
      <g
        onClick={() => onSelect("collatorA")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("collatorA") ? "url(#glowStrong)" : undefined}
      >
        <circle
          cx={positions.collatorA.x}
          cy={positions.collatorA.y}
          r="24"
          fill={COLORS.bgCard}
          stroke={COLORS.collator}
          strokeWidth={isHighlighted("collatorA") ? "2.5" : "1"}
          opacity={isHighlighted("collatorA") ? 1 : 0.7}
        />
        <text
          x={positions.collatorA.x}
          y={positions.collatorA.y + 4}
          textAnchor="middle"
          fill={COLORS.collator}
          fontSize="8"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          COL-A
        </text>
      </g>

      {/* Collator B */}
      <g
        onClick={() => onSelect("collatorA")}
        style={{ cursor: "pointer" }}
      >
        <circle
          cx={positions.collatorB.x}
          cy={positions.collatorB.y}
          r="24"
          fill={COLORS.bgCard}
          stroke={COLORS.collator}
          strokeWidth="1"
          opacity="0.7"
        />
        <text
          x={positions.collatorB.x}
          y={positions.collatorB.y + 4}
          textAnchor="middle"
          fill={COLORS.collator}
          fontSize="8"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          COL-B
        </text>
      </g>

      {/* Fisherman */}
      <g
        onClick={() => onSelect("fisherman")}
        style={{ cursor: "pointer" }}
        filter={isHighlighted("fisherman") ? "url(#glowStrong)" : undefined}
      >
        <polygon
          points={`${positions.fisherman.x},${positions.fisherman.y - 26} ${positions.fisherman.x + 26},${positions.fisherman.y + 16} ${positions.fisherman.x - 26},${positions.fisherman.y + 16}`}
          fill={COLORS.bgCard}
          stroke={COLORS.fisherman}
          strokeWidth={isHighlighted("fisherman") ? "2.5" : "1"}
          opacity={isHighlighted("fisherman") ? 1 : 0.7}
        />
        <text
          x={positions.fisherman.x}
          y={positions.fisherman.y + 8}
          textAnchor="middle"
          fill={COLORS.fisherman}
          fontSize="7"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          🎣
        </text>
      </g>

      {/* Nominator */}
      <g
        onClick={() => onSelect("nominator")}
        style={{ cursor: "pointer" }}
      >
        <rect
          x={positions.nominator.x - 40}
          y={positions.nominator.y - 18}
          width="80"
          height="36"
          rx="18"
          fill={COLORS.bgCard}
          stroke={COLORS.nominator}
          strokeWidth="1"
          opacity="0.7"
        />
        <text
          x={positions.nominator.x}
          y={positions.nominator.y + 5}
          textAnchor="middle"
          fill={COLORS.nominator}
          fontSize="9"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          NOMINATORS
        </text>
      </g>

      {/* Bridge */}
      <g
        onClick={() => onSelect("bridge")}
        style={{ cursor: "pointer" }}
      >
        <rect
          x={positions.bridge.x - 36}
          y={positions.bridge.y - 16}
          width="72"
          height="32"
          rx="6"
          fill={COLORS.bgCard}
          stroke="#627eea"
          strokeWidth="1"
          strokeDasharray="4,3"
          opacity="0.6"
        />
        <text
          x={positions.bridge.x}
          y={positions.bridge.y + 5}
          textAnchor="middle"
          fill="#627eea"
          fontSize="8"
          fontWeight="700"
          fontFamily="'JetBrains Mono', monospace"
        >
          BRIDGE
        </text>
      </g>

      {/* Ethereum */}
      <g onClick={() => onSelect("bridge")} style={{ cursor: "pointer" }}>
        <rect
          x={positions.ethereum.x - 44}
          y={positions.ethereum.y - 16}
          width="88"
          height="32"
          rx="6"
          fill={COLORS.bgCard}
          stroke="#627eea"
          strokeWidth="1"
          strokeDasharray="4,3"
          opacity="0.5"
        />
        <text
          x={positions.ethereum.x}
          y={positions.ethereum.y - 1}
          textAnchor="middle"
          fill="#627eea"
          fontSize="8"
          fontWeight="600"
          fontFamily="'JetBrains Mono', monospace"
        >
          ⟠ ETHEREUM
        </text>
        <text
          x={positions.ethereum.x}
          y={positions.ethereum.y + 12}
          textAnchor="middle"
          fill={COLORS.textDim}
          fontSize="7"
          fontFamily="'JetBrains Mono', monospace"
        >
          (Virtual Parachain)
        </text>
      </g>

      {/* Queues labels */}
      <g onClick={() => onSelect("egress")} style={{ cursor: "pointer" }}>
        <rect x="152" y="290" width="56" height="22" rx="4" fill={COLORS.bgCard} stroke={COLORS.paraA} strokeWidth="0.5" opacity="0.5" />
        <text x="180" y="305" textAnchor="middle" fill={COLORS.paraA} fontSize="7" fontWeight="600" fontFamily="'JetBrains Mono', monospace">
          EGRESS 📤
        </text>
      </g>
      <g onClick={() => onSelect("ingress")} style={{ cursor: "pointer" }}>
        <rect x="590" y="290" width="60" height="22" rx="4" fill={COLORS.bgCard} stroke={COLORS.paraB} strokeWidth="0.5" opacity="0.5" />
        <text x="620" y="305" textAnchor="middle" fill={COLORS.paraB} fontSize="7" fontWeight="600" fontFamily="'JetBrains Mono', monospace">
          INGRESS 📥
        </text>
      </g>

      {/* Click hint */}
      <text x="400" y="572" textAnchor="middle" fill={COLORS.textDim} fontSize="10" fontFamily="'JetBrains Mono', monospace" opacity="0.5">
        tap any element to learn more
      </text>
    </svg>
  );
}

function InfoPanel({ selected, onClose }) {
  const info = INFO[selected];
  if (!info) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        animation: "fadeIn 0.2s ease",
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          backdropFilter: "blur(8px)",
        }}
      />
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          background: COLORS.bgCard,
          border: `1px solid ${info.color}40`,
          borderRadius: "20px",
          padding: "32px",
          maxWidth: "520px",
          width: "100%",
          maxHeight: "80vh",
          overflowY: "auto",
          animation: "slideUp 0.3s ease",
          boxShadow: `0 0 60px ${info.color}15`,
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "50%",
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: COLORS.textDim,
            fontSize: "16px",
          }}
        >
          ✕
        </button>

        <div
          style={{
            fontSize: "32px",
            marginBottom: "12px",
          }}
        >
          {info.icon}
        </div>

        <h2
          style={{
            color: info.color,
            fontSize: "22px",
            fontWeight: "800",
            fontFamily: "'Space Grotesk', 'JetBrains Mono', sans-serif",
            margin: "0 0 4px",
            lineHeight: 1.2,
          }}
        >
          {info.title}
        </h2>
        <p
          style={{
            color: COLORS.textDim,
            fontSize: "13px",
            fontFamily: "'JetBrains Mono', monospace",
            margin: "0 0 20px",
          }}
        >
          {info.subtitle}
        </p>

        <p
          style={{
            color: COLORS.text,
            fontSize: "14px",
            lineHeight: 1.7,
            margin: "0 0 20px",
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
          }}
        >
          {info.description}
        </p>

        <div
          style={{
            background: `${info.color}08`,
            border: `1px solid ${info.color}20`,
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              color: info.color,
              fontSize: "11px",
              fontWeight: "700",
              fontFamily: "'JetBrains Mono', monospace",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "10px",
            }}
          >
            Key Points
          </div>
          {info.keyPoints.map((point, i) => (
            <div
              key={i}
              style={{
                color: COLORS.text,
                fontSize: "13px",
                lineHeight: 1.6,
                fontFamily: "'Inter', 'Segoe UI', sans-serif",
                padding: "4px 0",
                paddingLeft: "16px",
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  color: info.color,
                  opacity: 0.6,
                }}
              >
                ›
              </span>
              {point}
            </div>
          ))}
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "12px",
            padding: "14px 16px",
          }}
        >
          <div
            style={{
              color: COLORS.textDim,
              fontSize: "11px",
              fontWeight: "700",
              fontFamily: "'JetBrains Mono', monospace",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "6px",
            }}
          >
            Real-World Analogy
          </div>
          <div
            style={{
              color: COLORS.text,
              fontSize: "14px",
              lineHeight: 1.6,
              fontFamily: "'Inter', 'Segoe UI', sans-serif",
            }}
          >
            {info.analogy}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PolkadotVisualizer() {
  const [selected, setSelected] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= SCENARIO_STEPS.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 4000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying]);

  const handlePlay = () => {
    if (activeStep >= SCENARIO_STEPS.length - 1) {
      setActiveStep(0);
    }
    setIsPlaying(!isPlaying);
  };

  const step = SCENARIO_STEPS[activeStep];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        color: COLORS.text,
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        overflow: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Space+Grotesk:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div
        style={{
          padding: "28px 24px 0",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "4px 14px",
            background: `${COLORS.relay}15`,
            border: `1px solid ${COLORS.relay}30`,
            borderRadius: "100px",
            fontSize: "10px",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: "600",
            color: COLORS.relay,
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            marginBottom: "12px",
          }}
        >
          Interactive Explainer
        </div>
        <h1
          style={{
            fontSize: "clamp(22px, 4vw, 32px)",
            fontWeight: "800",
            fontFamily: "'Space Grotesk', sans-serif",
            background: `linear-gradient(135deg, ${COLORS.text} 0%, ${COLORS.relay} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1.2,
            marginBottom: "6px",
          }}
        >
          The Polkadot Ecosystem
        </h1>
        <p
          style={{
            color: COLORS.textDim,
            fontSize: "13px",
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          Tap any element to learn what it does
        </p>
      </div>

      {/* Diagram */}
      <div
        style={{
          padding: "10px 12px",
          maxWidth: "800px",
          margin: "0 auto",
        }}
      >
        <NetworkDiagram
          onSelect={setSelected}
          activeStep={activeStep}
          highlighted={step?.highlight || []}
        />
      </div>

      {/* Scenario Player */}
      <div
        style={{
          maxWidth: "700px",
          margin: "0 auto",
          padding: "0 20px 32px",
        }}
      >
        <div
          style={{
            background: COLORS.bgCard,
            border: `1px solid ${COLORS.border}`,
            borderRadius: "16px",
            padding: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: "700",
                color: COLORS.relay,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              🔄 Live Scenario: Cross-Chain Transfer
            </div>
            <button
              onClick={handlePlay}
              style={{
                background: isPlaying
                  ? "rgba(255,255,255,0.05)"
                  : `${COLORS.relay}20`,
                border: `1px solid ${isPlaying ? "rgba(255,255,255,0.1)" : COLORS.relay + "40"}`,
                borderRadius: "100px",
                padding: "6px 16px",
                color: isPlaying ? COLORS.textDim : COLORS.relay,
                fontSize: "11px",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              {isPlaying ? "⏸ Pause" : "▶ Auto-Play"}
            </button>
          </div>

          {/* Step indicator */}
          <div
            style={{
              display: "flex",
              gap: "4px",
              marginBottom: "16px",
            }}
          >
            {SCENARIO_STEPS.map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  setActiveStep(i);
                  setIsPlaying(false);
                }}
                style={{
                  flex: 1,
                  height: "4px",
                  borderRadius: "2px",
                  border: "none",
                  background:
                    i === activeStep
                      ? COLORS.relay
                      : i < activeStep
                      ? `${COLORS.relay}50`
                      : "rgba(255,255,255,0.08)",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
              />
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: `${COLORS.relay}15`,
                border: `1px solid ${COLORS.relay}30`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "14px",
                fontWeight: "800",
                color: COLORS.relay,
                fontFamily: "'JetBrains Mono', monospace",
                flexShrink: 0,
              }}
            >
              {activeStep + 1}
            </div>
            <div>
              <div
                style={{
                  fontWeight: "700",
                  fontSize: "15px",
                  fontFamily: "'Space Grotesk', sans-serif",
                  color: COLORS.text,
                  marginBottom: "6px",
                }}
              >
                {step.label}
              </div>
              <div
                style={{
                  fontSize: "13px",
                  lineHeight: 1.7,
                  color: COLORS.textDim,
                }}
              >
                {step.description}
              </div>
            </div>
          </div>

          {/* Nav buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "20px",
              paddingTop: "16px",
              borderTop: `1px solid ${COLORS.border}`,
            }}
          >
            <button
              onClick={() => {
                setActiveStep(Math.max(0, activeStep - 1));
                setIsPlaying(false);
              }}
              disabled={activeStep === 0}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                padding: "8px 18px",
                color: activeStep === 0 ? "rgba(255,255,255,0.15)" : COLORS.textDim,
                fontSize: "12px",
                fontFamily: "'JetBrains Mono', monospace",
                cursor: activeStep === 0 ? "default" : "pointer",
              }}
            >
              ← Previous
            </button>
            <button
              onClick={() => {
                setActiveStep(
                  Math.min(SCENARIO_STEPS.length - 1, activeStep + 1)
                );
                setIsPlaying(false);
              }}
              disabled={activeStep === SCENARIO_STEPS.length - 1}
              style={{
                background:
                  activeStep === SCENARIO_STEPS.length - 1
                    ? "rgba(255,255,255,0.04)"
                    : `${COLORS.relay}15`,
                border: `1px solid ${
                  activeStep === SCENARIO_STEPS.length - 1
                    ? "rgba(255,255,255,0.08)"
                    : COLORS.relay + "30"
                }`,
                borderRadius: "8px",
                padding: "8px 18px",
                color:
                  activeStep === SCENARIO_STEPS.length - 1
                    ? "rgba(255,255,255,0.15)"
                    : COLORS.relay,
                fontSize: "12px",
                fontFamily: "'JetBrains Mono', monospace",
                cursor:
                  activeStep === SCENARIO_STEPS.length - 1
                    ? "default"
                    : "pointer",
              }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Info Panel Modal */}
      {selected && (
        <InfoPanel selected={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
