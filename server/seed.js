const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Community = require('./models/Community');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Notification = require('./models/Notification');
const Feedback = require('./models/Feedback');

dotenv.config();

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);
const daysAgo = (d) => new Date(Date.now() - d * 24 * 3600 * 1000);

async function seed() {
  await connectDB();

  console.log('Clearing existing Threadly collections...');
  await Promise.all([
    User.deleteMany({}),
    Community.deleteMany({}),
    Post.deleteMany({}),
    Comment.deleteMany({}),
    Notification.deleteMany({}),
    Feedback.deleteMany({}),
  ]);

  // 1. Create 3 users (User.create hashes passwords via pre-save hook)
  const users = await User.create([
    {
      username: 'elena_vance',
      email: 'elena@threadly.dev',
      password: 'Password123!',
      karma: 184,
      createdAt: daysAgo(45),
    },
    {
      username: 'marcus_chen',
      email: 'marcus@threadly.dev',
      password: 'Password123!',
      karma: 142,
      createdAt: daysAgo(30),
    },
    {
      username: 'claire_dubois',
      email: 'claire@threadly.dev',
      password: 'Password123!',
      karma: 96,
      createdAt: daysAgo(21),
    },
  ]);

  const [elena, marcus, claire] = users;

  // 2. Create 4 communities with rich rules & settings
  const communities = await Community.create([
    {
      name: 'webdev',
      description:
        'Thoughtful engineering discussions on modern web architecture, APIs, performance, and developer craft.',
      creator: elena._id,
      members: [elena._id, marcus._id, claire._id],
      settings: {
        flairRequired: true,
        flairs: ['Discussion', 'Architecture', 'Showcase', 'Help'],
        minTitleLength: 10,
        bannedKeywords: ['buy followers', 'crypto giveaway', 'click here'],
        allowLinks: true,
      },
      rules: [
        {
          title: 'Use a descriptive title (10+ characters)',
          description: 'Titles must clearly summarize the topic or question with at least 10 characters.',
          type: 'error',
        },
        {
          title: 'Select an accurate post flair',
          description: 'Every submission requires a flair so engineers can filter by topic.',
          type: 'error',
        },
        {
          title: 'No spam or promotional keywords',
          description: 'Avoid promotional clickbait phrases such as "click here" or "crypto giveaway".',
          type: 'error',
        },
        {
          title: 'Share context and reproducible details',
          description: 'Include stack context or constraints in the post body to encourage deeper replies.',
          type: 'warning',
        },
      ],
    },
    {
      name: 'design_critique',
      description:
        'Editorial typography, color harmony, interaction design, and constructive interface critiques.',
      creator: claire._id,
      members: [elena._id, claire._id],
      settings: {
        flairRequired: true,
        flairs: ['UI/UX', 'Typography', 'Feedback', 'Case Study'],
        minTitleLength: 12,
        bannedKeywords: ['dm for rates', 'free exposure'],
        allowLinks: true,
      },
      rules: [
        {
          title: 'Descriptive critique titles (12+ characters)',
          description: 'State the artifact and the specific feedback area you want reviewed.',
          type: 'error',
        },
        {
          title: 'Flair is mandatory for design threads',
          description: 'Tag your post with UI/UX, Typography, Feedback, or Case Study.',
          type: 'error',
        },
        {
          title: 'No solicitation or rate pitching',
          description: 'Do not post commercial solicitation phrases such as "dm for rates".',
          type: 'error',
        },
        {
          title: 'Explain your design constraints',
          description: 'Mention target users, contrast targets, or layout goals in the body.',
          type: 'warning',
        },
      ],
    },
    {
      name: 'minimalism',
      description:
        'Intentional living, calm digital workspaces, and reducing visual and cognitive clutter.',
      creator: marcus._id,
      members: [elena._id, marcus._id, claire._id],
      settings: {
        flairRequired: false,
        flairs: ['Essay', 'Space', 'Digital', 'Question'],
        minTitleLength: 8,
        bannedKeywords: ['affiliate', 'promo code'],
        allowLinks: false,
      },
      rules: [
        {
          title: 'Text-only reflections (no external links)',
          description: 'r/minimalism disables external links to keep discussions self-contained and ad-free.',
          type: 'error',
        },
        {
          title: 'No affiliate or promo content',
          description: 'Posts mentioning "affiliate" or "promo code" are blocked automatically.',
          type: 'error',
        },
        {
          title: 'Clear titles (8+ characters)',
          description: 'Keep titles calm, readable, and at least 8 characters without all-caps shouting.',
          type: 'error',
        },
        {
          title: 'Consider tagging with a calm flair',
          description: 'Optional flairs help readers browse Essays, Digital habits, or Questions.',
          type: 'warning',
        },
      ],
    },
    {
      name: 'bookclub',
      description:
        'Slow reading notes, literary fiction, essays on craft, and monthly shared reading threads.',
      creator: elena._id,
      members: [elena._id, marcus._id],
      settings: {
        flairRequired: false,
        flairs: ['Review', 'Spoiler-Free', 'Recommendation', 'Quote'],
        minTitleLength: 6,
        bannedKeywords: ['free pdf', 'pirate'],
        allowLinks: true,
      },
      rules: [
        {
          title: 'Respect copyright and authors',
          description: 'Never request or share pirated copies ("free pdf", "pirate").',
          type: 'error',
        },
        {
          title: 'Include book title (6+ characters)',
          description: 'Reference the book or essay clearly in your post title.',
          type: 'error',
        },
        {
          title: 'Mark spoilers thoughtfully',
          description: 'Use the Spoiler-Free flair when writing an introductory recommendation.',
          type: 'warning',
        },
      ],
    },
  ]);

  const [webdev, design, minimalism, bookclub] = communities;

  // Sync user joinedCommunities
  elena.joinedCommunities = [webdev._id, design._id, minimalism._id, bookclub._id];
  marcus.joinedCommunities = [webdev._id, minimalism._id, bookclub._id];
  claire.joinedCommunities = [webdev._id, design._id, minimalism._id];
  await Promise.all([elena.save(), marcus.save(), claire.save()]);

  // 3. Create 15 posts across communities and timestamps
  const postsData = [
    {
      title: 'Why long comment threads feel broken on Reddit—and how overview minimaps fix them',
      body: 'When a technical thread crosses 40+ replies, readers lose track of which branches hold the core debate versus tangential jokes. Adding a lightweight deterministic overview card with OP reply filters and branch jump bars preserves depth without forcing AI summaries.',
      type: 'text',
      flair: 'Architecture',
      author: elena._id,
      community: webdev._id,
      upvotes: [elena._id, marcus._id, claire._id],
      downvotes: [],
      score: 42,
      isPinned: true,
      createdAt: hoursAgo(3),
    },
    {
      title: 'Rule-aware post composers cut moderation queue noise by half',
      body: 'Most users only discover a community rule after a bot removes their submission. Validating min title length, required flairs, and link policies live while typing turns friction into immediate clarity.',
      type: 'text',
      flair: 'Discussion',
      author: marcus._id,
      community: webdev._id,
      upvotes: [elena._id, marcus._id],
      downvotes: [],
      score: 29,
      createdAt: hoursAgo(7),
    },
    {
      title: 'Designing warm editorial palettes that still pass WCAG AA contrast',
      body: 'Pairing deep burgundy (#6D0E13) with warm creme (#EEE4DA) and ink (#2B1A1A) creates a bookish aesthetic while keeping body text crisp. The main pitfall is placing white text over dusty rose or sand—always reserve white/creme text for burgundy surfaces.',
      type: 'text',
      flair: 'Typography',
      author: claire._id,
      community: design._id,
      upvotes: [elena._id, claire._id, marcus._id],
      downvotes: [],
      score: 37,
      isPinned: true,
      createdAt: hoursAgo(5),
    },
    {
      title: 'Cormorant Garamond + Inter pairing guide for readable discussion feeds',
      body: 'Using a serif display face for uppercase titles and a neutral grotesque for body copy establishes clear hierarchy. Keep tracking slightly wide on display headers and stick to 1.6 line height on long-form comments.',
      type: 'text',
      flair: 'Case Study',
      author: elena._id,
      community: design._id,
      upvotes: [elena._id, claire._id],
      downvotes: [],
      score: 24,
      createdAt: hoursAgo(14),
    },
    {
      title: 'How I simplified my morning reading routine to three RSS feeds and zero notifications',
      body: 'Turning off non-human notifications made reading feel deliberate again. I check discussions once after coffee and once in the evening, which turns reactive scrolling into calm participation.',
      type: 'text',
      flair: 'Digital',
      author: marcus._id,
      community: minimalism._id,
      upvotes: [marcus._id, elena._id, claire._id],
      downvotes: [],
      score: 31,
      createdAt: hoursAgo(10),
    },
    {
      title: 'Optimistic voting in React without jarring layout shifts',
      body: 'Updating vote counts immediately on click while storing the previous state in a ref or snapshot lets the UI feel instantaneous, then gracefully rolls back with a toast if the network call fails.',
      type: 'text',
      flair: 'Showcase',
      author: elena._id,
      community: webdev._id,
      upvotes: [elena._id, marcus._id],
      downvotes: [],
      score: 18,
      createdAt: daysAgo(1),
    },
    {
      title: 'The Architecture of Happiness — rereading Alain de Botton in 2026',
      body: 'Every chapter lingers on how physical spaces shape our emotional baseline. Which passage stuck with you the longest?',
      type: 'text',
      flair: 'Review',
      author: claire._id,
      community: bookclub._id,
      upvotes: [claire._id, elena._id],
      downvotes: [],
      score: 21,
      createdAt: daysAgo(1),
    },
    {
      title: 'MongoDB text indexes vs regex search for medium-sized discussion apps',
      body: 'For tens of thousands of posts, a compound text index on title and body handles stemmed word queries fast, while a regex fallback covers partial prefix typing in navbar dropdowns.',
      type: 'text',
      flair: 'Architecture',
      author: marcus._id,
      community: webdev._id,
      upvotes: [marcus._id, elena._id],
      downvotes: [],
      score: 16,
      createdAt: daysAgo(2),
    },
    {
      title: 'Critique request: two-column composer with live rule highlighting',
      body: 'Should the rules sidebar stay sticky on desktop while scrolling long post drafts? Looking for feedback on visual balance between error highlights in burgundy and gentle warnings in dusty pink.',
      type: 'text',
      flair: 'Feedback',
      author: elena._id,
      community: design._id,
      upvotes: [elena._id, claire._id],
      downvotes: [],
      score: 15,
      createdAt: daysAgo(2),
    },
    {
      title: 'Decluttering a 600-book shelf down to 60 favorites I will actually reread',
      body: 'Keeping only books that changed how I think or carry handwritten margin notes turned my living room from storage into a personal library.',
      type: 'text',
      flair: 'Space',
      author: claire._id,
      community: minimalism._id,
      upvotes: [claire._id, marcus._id],
      downvotes: [],
      score: 27,
      createdAt: daysAgo(3),
    },
    {
      title: 'Monthly Pick: Invisible Cities by Italo Calvino (Spoiler-Free Intro)',
      body: 'Short poetic vignettes framed as conversations between Marco Polo and Kublai Khan. Ideal for reading two chapters a night.',
      type: 'text',
      flair: 'Spoiler-Free',
      author: elena._id,
      community: bookclub._id,
      upvotes: [elena._id, marcus._id, claire._id],
      downvotes: [],
      score: 34,
      createdAt: daysAgo(4),
    },
    {
      title: 'Express validator patterns that keep API error payloads consistent',
      body: 'Returning { field, message } arrays from a single validate middleware allows React forms to map server errors directly under each input without ad-hoc parsing.',
      type: 'link',
      url: 'https://express-validator.github.io/docs/',
      flair: 'Help',
      author: marcus._id,
      community: webdev._id,
      upvotes: [marcus._id],
      downvotes: [],
      score: 11,
      createdAt: daysAgo(5),
    },
    {
      title: 'Why pill-shaped filter chips improve keyboard navigation in dense feeds',
      body: 'Using explicit aria-pressed states and high-contrast focus rings makes sorting and flair filtering effortless for keyboard-only users.',
      type: 'text',
      flair: 'UI/UX',
      author: claire._id,
      community: design._id,
      upvotes: [claire._id, elena._id],
      downvotes: [],
      score: 13,
      createdAt: daysAgo(6),
    },
    {
      title: 'What single habit saved you the most mental energy this quarter?',
      body: 'For me it was batching async messages twice a day and keeping my desktop completely empty.',
      type: 'text',
      flair: 'Question',
      author: elena._id,
      community: minimalism._id,
      upvotes: [elena._id, marcus._id],
      downvotes: [],
      score: 19,
      createdAt: daysAgo(8),
    },
    {
      title: 'Draft announcement: archived test post for status tracking',
      body: 'This older post was archived by its author and demonstrates the Removed badge in the personal dashboard.',
      type: 'text',
      flair: 'Discussion',
      author: elena._id,
      community: webdev._id,
      upvotes: [elena._id],
      downvotes: [],
      score: 3,
      status: 'removed',
      createdAt: daysAgo(9),
    },
  ];

  const posts = await Post.create(postsData);

  // 4. Create 40 nested comments across posts
  // Helper to create comments cleanly while linking parentComment
  const createComment = async ({ body, author, post, parentComment = null, score = 1, isPinned = false, createdAt }) => {
    const upvotes = score > 0 ? [author] : [];
    return Comment.create({
      body,
      author,
      post,
      parentComment,
      upvotes,
      downvotes: [],
      score,
      isPinned,
      createdAt,
    });
  };

  // Post 0: 12 nested comments (rich branches for Thread Overview Panel & Minimap!)
  const p0c1 = await createComment({
    body: 'The branch minimap is genuinely the missing piece in long discussions. Being able to jump straight to the three deepest subtrees saves so much scrolling.',
    author: marcus._id,
    post: posts[0]._id,
    score: 19,
    isPinned: true,
    createdAt: hoursAgo(2.8),
  });
  const p0c1_1 = await createComment({
    body: 'Agreed—and keeping the summary deterministic (top comments + OP count + participants) means it never hallucinates claims nobody actually wrote.',
    author: elena._id,
    post: posts[0]._id,
    parentComment: p0c1._id,
    score: 14,
    createdAt: hoursAgo(2.5),
  });
  const p0c1_1_1 = await createComment({
    body: 'Plus it loads in a single fast aggregation query with zero external API latency.',
    author: claire._id,
    post: posts[0]._id,
    parentComment: p0c1_1._id,
    score: 9,
    createdAt: hoursAgo(2.3),
  });
  const p0c1_1_2 = await createComment({
    body: 'Exactly. Zero token cost and predictable output every time.',
    author: elena._id,
    post: posts[0]._id,
    parentComment: p0c1_1._id,
    score: 7,
    createdAt: hoursAgo(2.1),
  });
  const p0c1_2 = await createComment({
    body: 'Do you highlight the target comment when jumping from the minimap?',
    author: claire._id,
    post: posts[0]._id,
    parentComment: p0c1._id,
    score: 6,
    createdAt: hoursAgo(2.0),
  });
  const p0c1_2_1 = await createComment({
    body: 'Yes! Smooth scroll into view followed by a brief dusty-pink ring highlight so your eyes immediately lock onto the branch.',
    author: elena._id,
    post: posts[0]._id,
    parentComment: p0c1_2._id,
    score: 11,
    createdAt: hoursAgo(1.9),
  });

  const p0c2 = await createComment({
    body: 'The OP Replies filter chip is also underrated. Sometimes you just want to read the author’s clarifications without digging through 100 nested jokes.',
    author: claire._id,
    post: posts[0]._id,
    score: 12,
    createdAt: hoursAgo(2.4),
  });
  const p0c2_1 = await createComment({
    body: '100% — especially in Architecture or Help threads where the author answers follow-up questions about constraints.',
    author: marcus._id,
    post: posts[0]._id,
    parentComment: p0c2._id,
    score: 8,
    createdAt: hoursAgo(2.2),
  });
  const p0c2_2 = await createComment({
    body: 'And pairing it with aria-pressed makes screen-reader state super clear.',
    author: elena._id,
    post: posts[0]._id,
    parentComment: p0c2._id,
    score: 5,
    createdAt: hoursAgo(1.8),
  });

  const p0c3 = await createComment({
    body: 'Have you considered collapsing branches deeper than 4 levels automatically on mobile?',
    author: marcus._id,
    post: posts[0]._id,
    score: 4,
    createdAt: hoursAgo(1.5),
  });
  const p0c3_1 = await createComment({
    body: 'Every node has a one-click collapse toggle, which works nicely on narrow viewports.',
    author: elena._id,
    post: posts[0]._id,
    parentComment: p0c3._id,
    score: 6,
    createdAt: hoursAgo(1.2),
  });
  await createComment({
    body: 'Clean indentation caps on mobile also prevent text columns from getting squished.',
    author: claire._id,
    post: posts[0]._id,
    parentComment: p0c3_1._id,
    score: 3,
    createdAt: hoursAgo(1.0),
  });

  // Post 1: 5 comments
  const p1c1 = await createComment({
    body: 'Live debounced rule checking at 400ms hits a great sweet spot—no flicker while typing, immediate guidance when pausing.',
    author: elena._id,
    post: posts[1]._id,
    score: 11,
    isPinned: true,
    createdAt: hoursAgo(6),
  });
  await createComment({
    body: 'Highlighting the exact broken rule in the right-hand panel makes the disabled Submit button feel helpful instead of mysterious.',
    author: marcus._id,
    post: posts[1]._id,
    parentComment: p1c1._id,
    score: 7,
    createdAt: hoursAgo(5.5),
  });
  await createComment({
    body: 'Duplicate post warnings while drafting the title also save mods from merging identical threads.',
    author: claire._id,
    post: posts[1]._id,
    score: 9,
    createdAt: hoursAgo(5),
  });
  const p1c3 = await createComment({
    body: 'Do you also autosave the composer draft to localStorage?',
    author: claire._id,
    post: posts[1]._id,
    score: 5,
    createdAt: hoursAgo(4.5),
  });
  await createComment({
    body: 'Yes, saved per-user/draft so an accidental refresh never wipes a long writeup.',
    author: marcus._id,
    post: posts[1]._id,
    parentComment: p1c3._id,
    score: 6,
    createdAt: hoursAgo(4),
  });

  // Post 2: 6 comments
  const p2c1 = await createComment({
    body: 'Creme (#EEE4DA) + Ink (#2B1A1A) has a contrast ratio well over 11:1, which feels effortless on the eyes compared to pure #FFFFFF.',
    author: elena._id,
    post: posts[2]._id,
    score: 15,
    isPinned: true,
    createdAt: hoursAgo(4.2),
  });
  const p2c1_1 = await createComment({
    body: 'True! And avoiding white text on dusty rose (#C9A4A5) prevents those subtle readability issues.',
    author: claire._id,
    post: posts[2]._id,
    parentComment: p2c1._id,
    score: 10,
    createdAt: hoursAgo(4.0),
  });
  await createComment({
    body: 'Sand (#DBC4AC) borders give cards definition without harsh gray hairlines.',
    author: marcus._id,
    post: posts[2]._id,
    parentComment: p2c1_1._id,
    score: 5,
    createdAt: hoursAgo(3.8),
  });
  const p2c2 = await createComment({
    body: 'How does the burgundy upvote state look against sand cards?',
    author: marcus._id,
    post: posts[2]._id,
    score: 6,
    createdAt: hoursAgo(3.5),
  });
  await createComment({
    body: 'Super crisp—the deep wine hue immediately draws attention to active votes without looking neon.',
    author: claire._id,
    post: posts[2]._id,
    parentComment: p2c2._id,
    score: 8,
    createdAt: hoursAgo(3.2),
  });
  await createComment({
    body: 'Love the editorial magazine feel this brings to community discussions.',
    author: elena._id,
    post: posts[2]._id,
    score: 4,
    createdAt: hoursAgo(2.9),
  });

  // Post 3: 4 comments
  const p3c1 = await createComment({
    body: 'Uppercasing Cormorant Garamond with subtle letter-spacing really shines on page titles.',
    author: claire._id,
    post: posts[3]._id,
    score: 8,
    createdAt: hoursAgo(12),
  });
  await createComment({
    body: 'Just be careful to keep regular body paragraphs and comments in Inter so dense reading stays sharp.',
    author: elena._id,
    post: posts[3]._id,
    parentComment: p3c1._id,
    score: 6,
    createdAt: hoursAgo(11),
  });
  await createComment({
    body: 'Agreed, serif headings + sans-serif UI controls is timeless.',
    author: marcus._id,
    post: posts[3]._id,
    score: 4,
    createdAt: hoursAgo(10),
  });
  await createComment({
    body: 'What font weights did you load for Cormorant Garamond?',
    author: claire._id,
    post: posts[3]._id,
    score: 3,
    createdAt: hoursAgo(9),
  });

  // Post 4: 4 comments
  const p4c1 = await createComment({
    body: 'Batching notifications instead of getting pinged continuously completely changed my focus.',
    author: elena._id,
    post: posts[4]._id,
    score: 12,
    createdAt: hoursAgo(8),
  });
  await createComment({
    body: 'Same here—checking an inbox twice a day feels intentional rather than reactive.',
    author: marcus._id,
    post: posts[4]._id,
    parentComment: p4c1._id,
    score: 7,
    createdAt: hoursAgo(7.5),
  });
  await createComment({
    body: 'RSS is quietly making a huge comeback for thoughtful blogs.',
    author: claire._id,
    post: posts[4]._id,
    score: 5,
    createdAt: hoursAgo(7),
  });
  await createComment({
    body: 'What RSS reader do you recommend for desktop?',
    author: elena._id,
    post: posts[4]._id,
    score: 4,
    createdAt: hoursAgo(6.5),
  });

  // Post 5: 3 comments
  const p5c1 = await createComment({
    body: 'Optimistic updates make voting feel native. Just make sure double-clicks toggle cleanly back to 0.',
    author: marcus._id,
    post: posts[5]._id,
    score: 7,
    createdAt: hoursAgo(20),
  });
  await createComment({
    body: 'Yes! Clicking an active upvote sets value to 0 and cleanly restores the original karma delta.',
    author: elena._id,
    post: posts[5]._id,
    parentComment: p5c1._id,
    score: 5,
    createdAt: hoursAgo(19),
  });
  await createComment({
    body: 'And showing a polite aria-live toast on rollback ensures failures are never silent.',
    author: claire._id,
    post: posts[5]._id,
    score: 3,
    createdAt: hoursAgo(18),
  });

  // Post 6: 3 comments
  const p6c1 = await createComment({
    body: 'The section on how Japanese tea rooms celebrate imperfection is my favorite.',
    author: elena._id,
    post: posts[6]._id,
    score: 9,
    createdAt: hoursAgo(22),
  });
  await createComment({
    body: 'Yes! And the contrast he draws between minimalist warmth and sterile white boxes.',
    author: claire._id,
    post: posts[6]._id,
    parentComment: p6c1._id,
    score: 6,
    createdAt: hoursAgo(21),
  });
  await createComment({
    body: 'Adding this to my weekend reading stack.',
    author: marcus._id,
    post: posts[6]._id,
    score: 4,
    createdAt: hoursAgo(20),
  });

  // Post 10: 3 comments (total so far: 12+5+6+4+4+3+3+3 = 40!)
  const p10c1 = await createComment({
    body: 'Calvino’s descriptions of Octavia, the spiderweb city, live rent-free in my head.',
    author: marcus._id,
    post: posts[10]._id,
    score: 14,
    isPinned: true,
    createdAt: daysAgo(3),
  });
  await createComment({
    body: 'Every city turns out to be a different angle on Venice! Brilliant framing device.',
    author: elena._id,
    post: posts[10]._id,
    parentComment: p10c1._id,
    score: 9,
    createdAt: daysAgo(3),
  });
  await createComment({
    body: 'Perfect book for slow, reflective evening chapters.',
    author: claire._id,
    post: posts[10]._id,
    score: 5,
    createdAt: daysAgo(2),
  });

  // Update commentCount on every post accurately
  for (const p of posts) {
    const count = await Comment.countDocuments({ post: p._id });
    await Post.findByIdAndUpdate(p._id, { commentCount: count });
  }

  // 5. Create sample notifications
  await Notification.create([
    {
      recipient: elena._id,
      type: 'reply',
      message: 'u/marcus_chen commented on your post "Why long comment threads feel broken on Reddit—and how overview minimaps fix them"',
      link: `/r/webdev/comments/${posts[0]._id}`,
      isRead: false,
      createdAt: hoursAgo(2.8),
    },
    {
      recipient: elena._id,
      type: 'reply',
      message: 'u/claire_dubois commented on your post "Why long comment threads feel broken on Reddit—and how overview minimaps fix them"',
      link: `/r/webdev/comments/${posts[0]._id}`,
      isRead: false,
      createdAt: hoursAgo(2.4),
    },
    {
      recipient: elena._id,
      type: 'system',
      message: 'Your post in r/webdev reached 40+ upvotes!',
      link: `/r/webdev/comments/${posts[0]._id}`,
      isRead: true,
      createdAt: hoursAgo(1),
    },
    {
      recipient: marcus._id,
      type: 'reply',
      message: 'u/elena_vance replied to your comment on "Why long comment threads feel broken on Reddit—and how overview minimaps fix them"',
      link: `/r/webdev/comments/${posts[0]._id}`,
      isRead: false,
      createdAt: hoursAgo(2.5),
    },
  ]);

  // 6. Create initial feedback entries for static page
  await Feedback.create([
    {
      name: 'Nadia Patel',
      email: 'nadia@example.com',
      category: 'ux',
      message: 'The Thread Overview Minimap makes catching up on 50-comment discussions effortless.',
      createdAt: daysAgo(2),
    },
    {
      name: 'Liam O’Connor',
      email: 'liam@example.com',
      category: 'feature',
      message: 'Love seeing community rules highlight live as I draft a post—zero guesswork before submitting.',
      createdAt: daysAgo(1),
    },
  ]);

  const totalComments = await Comment.countDocuments();
  console.log(
    `Seeded successfully: ${users.length} users, ${communities.length} communities, ${posts.length} posts, ${totalComments} comments.`
  );
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
