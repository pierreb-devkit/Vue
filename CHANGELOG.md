# [3.2.0](https://github.com/pierreb-devkit/Vue/compare/v3.1.0...v3.2.0) (2027-01-01)

### Bug Fixes

* **analytics:** clean page addresses the same way in every event ([#5039](https://github.com/pierreb-devkit/Vue/issues/5039)) ([9679be2](https://github.com/pierreb-devkit/Vue/commit/9679be28038da3b2783972180d703ed3d781d248)), closes [#5038](https://github.com/pierreb-devkit/Vue/issues/5038)
* **app:** keep the sign-out message and the profile form after the session ends ([#5011](https://github.com/pierreb-devkit/Vue/issues/5011)) ([0bdeb70](https://github.com/pierreb-devkit/Vue/commit/0bdeb70cb62ee3042a9d2e38699f037c85ddcfc8)), references [#5009](https://github.com/pierreb-devkit/Vue/issues/5009) [#5009](https://github.com/pierreb-devkit/Vue/issues/5009) [#5009](https://github.com/pierreb-devkit/Vue/issues/5009)
* **auth:** keep a double-slash first page as it is ([157fbb1](https://github.com/pierreb-devkit/Vue/commit/157fbb1fd50d6ca26d4d2387d6fbaac75e117771))
* **auth:** leave out an attribution too long for the start address ([ddde889](https://github.com/pierreb-devkit/Vue/commit/ddde889137c3486f5b7ce06538d0f0f10e7c6626))
* **auth:** reload the other tabs when the signed-in user changes ([#5012](https://github.com/pierreb-devkit/Vue/issues/5012)) ([1c84e6f](https://github.com/pierreb-devkit/Vue/commit/1c84e6fb12de23bdd39006ef33bebe5765e26822)), references [#5010](https://github.com/pierreb-devkit/Vue/issues/5010) [#5010](https://github.com/pierreb-devkit/Vue/issues/5010)
* **auth:** submit the sign-in, sign-up, reset and forgot forms on Enter ([#5065](https://github.com/pierreb-devkit/Vue/issues/5065)) ([0dd4095](https://github.com/pierreb-devkit/Vue/commit/0dd4095904dedaa262d29d97010418e55df5d297)), references [#5064](https://github.com/pierreb-devkit/Vue/issues/5064)
* **auth:** the next user on a tab no longer sees the last user's data ([#5008](https://github.com/pierreb-devkit/Vue/issues/5008)) ([9b47970](https://github.com/pierreb-devkit/Vue/commit/9b47970382f869d33901984cd2015f09ba45d18d)), references [#5007](https://github.com/pierreb-devkit/Vue/issues/5007) [#5007](https://github.com/pierreb-devkit/Vue/issues/5007)
* **billing:** balance display follows the server rule around zero and for admins ([#4998](https://github.com/pierreb-devkit/Vue/issues/4998)) ([a6524ba](https://github.com/pierreb-devkit/Vue/commit/a6524baac14117b48ec5c8a806cffc1a2d3d84bf)), references [#4997](https://github.com/pierreb-devkit/Vue/issues/4997) [#4997](https://github.com/pierreb-devkit/Vue/issues/4997) [#4997](https://github.com/pierreb-devkit/Vue/issues/4997)
* **billing:** billing page says how much is owed below zero ([#4995](https://github.com/pierreb-devkit/Vue/issues/4995)) ([#4996](https://github.com/pierreb-devkit/Vue/issues/4996)) ([9fb390f](https://github.com/pierreb-devkit/Vue/commit/9fb390f17314fde744440dbea114070924577985))
* **billing:** compute gauge says how much is owed below zero ([#4870](https://github.com/pierreb-devkit/Vue/issues/4870)) ([#4994](https://github.com/pierreb-devkit/Vue/issues/4994)) ([8e1fa3a](https://github.com/pierreb-devkit/Vue/commit/8e1fa3aa74d33cb9beb3b92c0d1dc09bb31b14f3))
* **billing:** disable the Free card button for a paying customer ([#4989](https://github.com/pierreb-devkit/Vue/issues/4989)) ([c3fd64b](https://github.com/pierreb-devkit/Vue/commit/c3fd64b15fcca6bbce7cfd09e2e0de0a9a8dc899))
* **billing:** keep two messages opened at once readable ([#5019](https://github.com/pierreb-devkit/Vue/issues/5019)) ([545dec1](https://github.com/pierreb-devkit/Vue/commit/545dec1d03b69f8e55e1cb2b7b68911937c09404)), closes [#5016](https://github.com/pierreb-devkit/Vue/issues/5016)
* **billing:** nothing of the previous account is left after a sign-out ([#5003](https://github.com/pierreb-devkit/Vue/issues/5003)) ([#5004](https://github.com/pierreb-devkit/Vue/issues/5004)) ([1ed3573](https://github.com/pierreb-devkit/Vue/commit/1ed3573664aaefe55b3ebe1950b8e4a7072e78c0))
* **billing:** say the new quota applies right away on a downgrade ([#4982](https://github.com/pierreb-devkit/Vue/issues/4982)) ([#4983](https://github.com/pierreb-devkit/Vue/issues/4983)) ([18da3a7](https://github.com/pierreb-devkit/Vue/commit/18da3a78f211cb31505d1c3461a7733d97d53e0f))
* **billing:** usage pop-up and menu tooltip follow the server rule ([#5000](https://github.com/pierreb-devkit/Vue/issues/5000)) ([00bcb91](https://github.com/pierreb-devkit/Vue/commit/00bcb912ea22b588c2bb37132ce5d185c8b2cae5)), references [#4999](https://github.com/pierreb-devkit/Vue/issues/4999) [#4999](https://github.com/pierreb-devkit/Vue/issues/4999) [#4999](https://github.com/pierreb-devkit/Vue/issues/4999) [#4999](https://github.com/pierreb-devkit/Vue/issues/4999) [#4999](https://github.com/pierreb-devkit/Vue/issues/4999)
* **billing:** wrap the already-active dialog buttons on narrow screens ([#5018](https://github.com/pierreb-devkit/Vue/issues/5018)) ([b4246e6](https://github.com/pierreb-devkit/Vue/commit/b4246e63e4768c0057bb6757f5141ae45327fee1)), closes [#5017](https://github.com/pierreb-devkit/Vue/issues/5017)
* **core:** follow billing being off, and title the legal pages ([#5054](https://github.com/pierreb-devkit/Vue/issues/5054)) ([29dd672](https://github.com/pierreb-devkit/Vue/commit/29dd672cbb1e9074720cb7c4cd3018f16d0fd729))
* **core:** full-screen dialogs are no longer covered by the mobile menu button ([#5006](https://github.com/pierreb-devkit/Vue/issues/5006)) ([655142c](https://github.com/pierreb-devkit/Vue/commit/655142c040797f5431f33ac405c49506e2d39f59)), references [#5005](https://github.com/pierreb-devkit/Vue/issues/5005) [#5005](https://github.com/pierreb-devkit/Vue/issues/5005)
* **core:** the mobile menu button no longer covers pop-up messages ([#5002](https://github.com/pierreb-devkit/Vue/issues/5002)) ([4436047](https://github.com/pierreb-devkit/Vue/commit/4436047abd7515690e956c1589c937d6d0450f19)), references [#5001](https://github.com/pierreb-devkit/Vue/issues/5001) [#5001](https://github.com/pierreb-devkit/Vue/issues/5001) [#5001](https://github.com/pierreb-devkit/Vue/issues/5001)
* **core:** validate route ids before use ([#5074](https://github.com/pierreb-devkit/Vue/issues/5074)) ([e589440](https://github.com/pierreb-devkit/Vue/commit/e589440701e7534165e9e2572230d7bd54f2763a))
* **docs:** show shared parameters and the allowed values of lists ([#5049](https://github.com/pierreb-devkit/Vue/issues/5049)) ([ce7dc0a](https://github.com/pierreb-devkit/Vue/commit/ce7dc0a3096e2218356a03654ea22d4b1e230edd))
* **errors:** always show why an account cannot be deleted ([#5063](https://github.com/pierreb-devkit/Vue/issues/5063)) ([9116c50](https://github.com/pierreb-devkit/Vue/commit/9116c50ea72339ee7b88da81bf2bac75285a6906))
* **home:** long section titles wrap on narrow screens ([#4993](https://github.com/pierreb-devkit/Vue/issues/4993)) ([2252783](https://github.com/pierreb-devkit/Vue/commit/22527834ed89389ecee3ec505264ef7596f72887))
* **security:** require and pin Node 26.15.1 (CVE-2026-143945) ([#5051](https://github.com/pierreb-devkit/Vue/issues/5051)) ([75cf605](https://github.com/pierreb-devkit/Vue/commit/75cf60527e7d008a3b69fa6927d14b42c1f44345))
* **server:** page addresses without their query part in the access log ([#5041](https://github.com/pierreb-devkit/Vue/issues/5041)) ([19da9eb](https://github.com/pierreb-devkit/Vue/commit/19da9eb3e6a6c78d1205174bb88a6d9d7270dc7c))
* **theme:** apply the text colours of the config ([#5053](https://github.com/pierreb-devkit/Vue/issues/5053)) ([c8d6c11](https://github.com/pierreb-devkit/Vue/commit/c8d6c11ec39aa5b1d10e3752e9a4fa21c1e1fdc5)), references [#5052](https://github.com/pierreb-devkit/Vue/issues/5052) [#5052](https://github.com/pierreb-devkit/Vue/issues/5052)

### Features

* **auth:** ask for the sign-in on the email verification page ([#5076](https://github.com/pierreb-devkit/Vue/issues/5076)) ([a7ace10](https://github.com/pierreb-devkit/Vue/commit/a7ace10e0b18043786334d2d4029fea12fa51e47))
* **auth:** pass first-touch attribution to an OAuth signup ([936ea44](https://github.com/pierreb-devkit/Vue/commit/936ea44ac2717204ac73fd526996c437ed1d5430)), closes [#5044](https://github.com/pierreb-devkit/Vue/issues/5044)
* **auth:** the OAuth sign-up buttons carry the invite token ([#4981](https://github.com/pierreb-devkit/Vue/issues/4981)) ([58347b8](https://github.com/pierreb-devkit/Vue/commit/58347b8d0b8a2af9a8a086de99cd1c52c8ba4c0b))
* **billing:** column count per pricing tab, yearly price per month, whole prices without cents ([#4991](https://github.com/pierreb-devkit/Vue/issues/4991)) ([15aa1c8](https://github.com/pierreb-devkit/Vue/commit/15aa1c8d684d28800d40cfa8a0537c921f09e8ca))
* **billing:** let apps set the usage alert place ([#5021](https://github.com/pierreb-devkit/Vue/issues/5021)) ([9e47787](https://github.com/pierreb-devkit/Vue/commit/9e47787a3e1f3f6726cf11a7959c3f83c6e19a57)), closes [#5020](https://github.com/pierreb-devkit/Vue/issues/5020)
* **docs:** show allowed values and defaults in the API reference ([#5047](https://github.com/pierreb-devkit/Vue/issues/5047)) ([9f6f22a](https://github.com/pierreb-devkit/Vue/commit/9f6f22ae7990a6c8e7f020373acf78c4dacc1002)), references [#5046](https://github.com/pierreb-devkit/Vue/issues/5046) [#5046](https://github.com/pierreb-devkit/Vue/issues/5046)
* **organizations:** add a member by email, show a pending member by email ([#4966](https://github.com/pierreb-devkit/Vue/issues/4966)) ([27fb987](https://github.com/pierreb-devkit/Vue/commit/27fb9878d25991ae280aeebd75ac1191cd803849)), closes [#4965](https://github.com/pierreb-devkit/Vue/issues/4965)
* **organizations:** copy an invite link from the members list ([#5037](https://github.com/pierreb-devkit/Vue/issues/5037)) ([433f803](https://github.com/pierreb-devkit/Vue/commit/433f803315b0c3abf72a23a435224a8383322d29)), references [#4964](https://github.com/pierreb-devkit/Vue/issues/4964) [#4964](https://github.com/pierreb-devkit/Vue/issues/4964) [#4964](https://github.com/pierreb-devkit/Vue/issues/4964) [#4964](https://github.com/pierreb-devkit/Vue/issues/4964) [#4964](https://github.com/pierreb-devkit/Vue/issues/4964) [#4964](https://github.com/pierreb-devkit/Vue/issues/4964)

### Performance Improvements

* **app:** load the video player and rarely used pages only when needed ([#5061](https://github.com/pierreb-devkit/Vue/issues/5061)) ([4ce90f9](https://github.com/pierreb-devkit/Vue/commit/4ce90f9267fb825653ad936712e4d747747931fa))

# [3.1.0](https://github.com/pierreb-devkit/Vue/compare/v3.0.1...v3.1.0) (2026-12-02)


### Bug Fixes

* **auth:** failed password reset stays on the page and shows the error ([#4882](https://github.com/pierreb-devkit/Vue/issues/4882)) ([46f502e](https://github.com/pierreb-devkit/Vue/commit/46f502ef8ef8101787a61510174d0a0e6306a507)), closes [#4873](https://github.com/pierreb-devkit/Vue/issues/4873)
* **auth:** own head title and description on sign-in, forgot and reset pages ([#4848](https://github.com/pierreb-devkit/Vue/issues/4848)) ([9f8fd96](https://github.com/pierreb-devkit/Vue/commit/9f8fd9627dde9828c6ec109d8bbb830d37fdaed2)), closes [#4847](https://github.com/pierreb-devkit/Vue/issues/4847)
* **billing:** a plain member sees the org usage at /users/billing ([#4866](https://github.com/pierreb-devkit/Vue/issues/4866)) ([c30d2b5](https://github.com/pierreb-devkit/Vue/commit/c30d2b57eab193e009636e214d41cfe4f05053eb)), closes [#4865](https://github.com/pierreb-devkit/Vue/issues/4865)
* **billing:** compute gauge shows a full ring when the balance is spent ([#4886](https://github.com/pierreb-devkit/Vue/issues/4886)) ([3c70f23](https://github.com/pierreb-devkit/Vue/commit/3c70f23affe692d99b63753f772e9efb09bf7038)), closes [#4548](https://github.com/pierreb-devkit/Vue/issues/4548) [#4883](https://github.com/pierreb-devkit/Vue/issues/4883)
* **billing:** show checkout and extras purchase to org owners and admins only ([#4859](https://github.com/pierreb-devkit/Vue/issues/4859)) ([c57f65c](https://github.com/pierreb-devkit/Vue/commit/c57f65c012a0ae06ef7aeff8c1aca81bf4f8c8e4)), closes [#4858](https://github.com/pierreb-devkit/Vue/issues/4858)
* **core:** footer two columns and real 44px links on phones ([#4808](https://github.com/pierreb-devkit/Vue/issues/4808)) ([e50c903](https://github.com/pierreb-devkit/Vue/commit/e50c903fa687f26295905dc57f56aa91c9776325)), closes [#4805](https://github.com/pierreb-devkit/Vue/issues/4805)
* **core:** header menus open without a fade so the glass blur shows at once ([#4812](https://github.com/pierreb-devkit/Vue/issues/4812)) ([138ae15](https://github.com/pierreb-devkit/Vue/commit/138ae15c9811eb4193893355e463c73f80d3eb83)), closes [#4811](https://github.com/pierreb-devkit/Vue/issues/4811)
* **core:** mobile header menu as one glass panel, burger inherits bar color ([#4806](https://github.com/pierreb-devkit/Vue/issues/4806)) ([96d518f](https://github.com/pierreb-devkit/Vue/commit/96d518fd7245f82807e5a0392588e523a356863c)), closes [#4803](https://github.com/pierreb-devkit/Vue/issues/4803)
* **home:** keep capabilities cards inside the phone width ([#4810](https://github.com/pierreb-devkit/Vue/issues/4810)) ([4bce064](https://github.com/pierreb-devkit/Vue/commit/4bce06428ca35e3b8a01534ca06ffccfe8dbe996))
* **home:** statistics band follows its content height on phones ([#4807](https://github.com/pierreb-devkit/Vue/issues/4807)) ([aa78008](https://github.com/pierreb-devkit/Vue/commit/aa78008bd524f1387dfa674fbaaeed8d76c559a5)), closes [#4804](https://github.com/pierreb-devkit/Vue/issues/4804)
* **home:** use display.xs for phone image heights ([#4832](https://github.com/pierreb-devkit/Vue/issues/4832)) ([da30a68](https://github.com/pierreb-devkit/Vue/commit/da30a68d4046de182677e5bd5bca24959642c6d0)), closes [pierreb-devkit/Vue#4831](https://github.com/pierreb-devkit/Vue/issues/4831)
* **prerender:** skip the error-state capture when the docs layer is off ([#4845](https://github.com/pierreb-devkit/Vue/issues/4845)) ([46d3578](https://github.com/pierreb-devkit/Vue/commit/46d3578ab1918e9c0a1f11fcfcb476598110edc8)), closes [#4843](https://github.com/pierreb-devkit/Vue/issues/4843)
* **seo:** own head per page, real prerendered API page, no home head leak ([#4836](https://github.com/pierreb-devkit/Vue/issues/4836)) ([52cc449](https://github.com/pierreb-devkit/Vue/commit/52cc44992517ab279d3bce17ba7892e1c8dc74e4)), closes [#4835](https://github.com/pierreb-devkit/Vue/issues/4835) [#4835](https://github.com/pierreb-devkit/Vue/issues/4835) [#4835](https://github.com/pierreb-devkit/Vue/issues/4835) [#4835](https://github.com/pierreb-devkit/Vue/issues/4835)
* **seo:** serve the built shell as SPA fallback, strip markdown from meta descriptions ([#4846](https://github.com/pierreb-devkit/Vue/issues/4846)) ([d840768](https://github.com/pierreb-devkit/Vue/commit/d840768a0cb479a2bb9ede42c9f85972a1aa53da)), closes [#4844](https://github.com/pierreb-devkit/Vue/issues/4844) [#4844](https://github.com/pierreb-devkit/Vue/issues/4844)
* **server:** compress and cache assets, no slash redirect, noindex not-found ([#4834](https://github.com/pierreb-devkit/Vue/issues/4834)) ([5e2aeda](https://github.com/pierreb-devkit/Vue/commit/5e2aedaf0a3bb9e065c9391672045eb8895c4bd7)), closes [#4833](https://github.com/pierreb-devkit/Vue/issues/4833)
* **theme:** remove global !important styles and Vuetify 2 text classes ([#4884](https://github.com/pierreb-devkit/Vue/issues/4884)) ([6a67ae6](https://github.com/pierreb-devkit/Vue/commit/6a67ae6a10fe1280be4595335be538d3bcc25543)), closes [#4874](https://github.com/pierreb-devkit/Vue/issues/4874)


### Features

* **admin:** Overview dashboard with KPIs, trends and activity ([#4872](https://github.com/pierreb-devkit/Vue/issues/4872)) ([f0a4ecd](https://github.com/pierreb-devkit/Vue/commit/f0a4ecda96905808110c2cb8853dc0995289c996)), closes [#4871](https://github.com/pierreb-devkit/Vue/issues/4871)
* **analytics:** strip credential query params from event URLs ([#4900](https://github.com/pierreb-devkit/Vue/issues/4900)) ([a68d074](https://github.com/pierreb-devkit/Vue/commit/a68d074713aa87ee5366a6ce63437f49b516d467)), closes [#4899](https://github.com/pierreb-devkit/Vue/issues/4899) [#4899](https://github.com/pierreb-devkit/Vue/issues/4899) [#4899](https://github.com/pierreb-devkit/Vue/issues/4899)
* **core:** project entry points for app start, vite plugins, home route and head icons ([#4885](https://github.com/pierreb-devkit/Vue/issues/4885)) ([5ac0087](https://github.com/pierreb-devkit/Vue/commit/5ac00870d67edc55e9e0bb7928f9038e7d56066f)), closes [#4876](https://github.com/pierreb-devkit/Vue/issues/4876)
* **docs:** new docs frame on Vuetify, optional two-pane guides ([#4819](https://github.com/pierreb-devkit/Vue/issues/4819)) ([5685ae4](https://github.com/pierreb-devkit/Vue/commit/5685ae400f3e083e5227b1815d8af50703d09aa7)), closes [#4818](https://github.com/pierreb-devkit/Vue/issues/4818)
* **docs:** one copy button, answer fence in its own card ([#4910](https://github.com/pierreb-devkit/Vue/issues/4910)) ([d45f81a](https://github.com/pierreb-devkit/Vue/commit/d45f81a5d05bcebb33c3d20eb48a682309821b0f)), closes [#4908](https://github.com/pierreb-devkit/Vue/issues/4908)
* **docs:** render a markdown guide as two panes ([#4912](https://github.com/pierreb-devkit/Vue/issues/4912)) ([b8dc69e](https://github.com/pierreb-devkit/Vue/commit/b8dc69e647a142fe59677a963c0a4ba4c20c8934)), closes [#4907](https://github.com/pierreb-devkit/Vue/issues/4907)
* **docs:** show the spec's request and answer examples in the API reference ([#4911](https://github.com/pierreb-devkit/Vue/issues/4911)) ([4ecde66](https://github.com/pierreb-devkit/Vue/commit/4ecde66489effb628c1c081742967c6a3a801aba)), closes [#4909](https://github.com/pierreb-devkit/Vue/issues/4909)
* **organizations:** invite an email with no account from the members dialog ([#4918](https://github.com/pierreb-devkit/Vue/issues/4918)) ([5ccb876](https://github.com/pierreb-devkit/Vue/commit/5ccb8765463f4ca6992e41f93edef1967fb6a011)), closes [#4915](https://github.com/pierreb-devkit/Vue/issues/4915)
* **organizations:** switch to the organization just accepted ([#4917](https://github.com/pierreb-devkit/Vue/issues/4917)) ([5342154](https://github.com/pierreb-devkit/Vue/commit/534215432913283d17e24040c0af7b46e73fbea1)), closes [#4916](https://github.com/pierreb-devkit/Vue/issues/4916) [#4916](https://github.com/pierreb-devkit/Vue/issues/4916)

## [3.0.1](https://github.com/pierreb-devkit/Vue/compare/v3.0.0...v3.0.1) (2026-11-01)


### Bug Fixes

* **app:** keep the drawer offset until the first route resolves ([#4788](https://github.com/pierreb-devkit/Vue/issues/4788)) ([3d6fff3](https://github.com/pierreb-devkit/Vue/commit/3d6fff32535f9b5f23f1281906d7f084edd78bfe)), closes [#4787](https://github.com/pierreb-devkit/Vue/issues/4787)
* **core:** center the sidenav logo in rail mode whatever its width ([#4776](https://github.com/pierreb-devkit/Vue/issues/4776)) ([8e661d9](https://github.com/pierreb-devkit/Vue/commit/8e661d9c3b9f2a06d0f19fefc7b5a242f6621165))
* **nginx:** relative Location on every redirect behind a TLS proxy ([#4786](https://github.com/pierreb-devkit/Vue/issues/4786)) ([aa99044](https://github.com/pierreb-devkit/Vue/commit/aa99044882d56f7acc00eebc9b7870241625413a)), closes [#4784](https://github.com/pierreb-devkit/Vue/issues/4784)

# [3.0.0](https://github.com/pierreb-devkit/Vue/compare/v2.3.0...v3.0.0) (2026-10-21)


* feat(billing)!: declare pricing tabs in config, each carrying its own content ([#4654](https://github.com/pierreb-devkit/Vue/issues/4654)) ([e04ef23](https://github.com/pierreb-devkit/Vue/commit/e04ef23355ea92fd1978dc1be9ffe36e3386645e))


### Bug Fixes

* **analytics:** gate attribution capture on posthog config + stack-update ordering note ([#4584](https://github.com/pierreb-devkit/Vue/issues/4584)) ([9e61b85](https://github.com/pierreb-devkit/Vue/commit/9e61b851dd98f1f00a6e76cb9dffcad8c8e06da7)), closes [#4024](https://github.com/pierreb-devkit/Vue/issues/4024)
* **app:** keep the requested page across sign-in ([#4725](https://github.com/pierreb-devkit/Vue/issues/4725)) ([713b464](https://github.com/pierreb-devkit/Vue/commit/713b464742d8c72e6ad503e7b2278e06a7f25977))
* **auth:** identify the signed-in user again on session restore ([#4752](https://github.com/pierreb-devkit/Vue/issues/4752)) ([#4755](https://github.com/pierreb-devkit/Vue/issues/4755)) ([1447360](https://github.com/pierreb-devkit/Vue/commit/144736033983917c2cdf9d1cceee95cdf8e082ae))
* **auth:** re-fetch serverConfig after in-SPA signin/signup ([#4539](https://github.com/pierreb-devkit/Vue/issues/4539)) ([1cb1c98](https://github.com/pierreb-devkit/Vue/commit/1cb1c98ef663385c787fe2fc98d18774a4f4b4ed)), closes [Node#3566](https://github.com/Node/issues/3566) [#4261](https://github.com/pierreb-devkit/Vue/issues/4261) [#4538](https://github.com/pierreb-devkit/Vue/issues/4538)
* **auth:** signout resets serverConfig to null ([#4541](https://github.com/pierreb-devkit/Vue/issues/4541)) ([2c02fac](https://github.com/pierreb-devkit/Vue/commit/2c02fac1134bd9b2862d5d1d2ebbcccb4d23cca9)), closes [#4539](https://github.com/pierreb-devkit/Vue/issues/4539) [#4540](https://github.com/pierreb-devkit/Vue/issues/4540) [#4459](https://github.com/pierreb-devkit/Vue/issues/4459)
* **auth:** stop signin auth-watcher from racing navigation past validate() ([#4534](https://github.com/pierreb-devkit/Vue/issues/4534)) ([0addeb9](https://github.com/pierreb-devkit/Vue/commit/0addeb93f0c2ccaa3fbce37f8f96e9fd114bcc49)), closes [#4528](https://github.com/pierreb-devkit/Vue/issues/4528) [#4533](https://github.com/pierreb-devkit/Vue/issues/4533) [#4533](https://github.com/pierreb-devkit/Vue/issues/4533)
* **auth:** stop signup auth-watcher from racing past email verification ([#4528](https://github.com/pierreb-devkit/Vue/issues/4528)) ([cbf4947](https://github.com/pierreb-devkit/Vue/commit/cbf4947799454008b12726aa8424ec67f7260be8)), closes [#4437](https://github.com/pierreb-devkit/Vue/issues/4437)
* **billing:** [#4654](https://github.com/pierreb-devkit/Vue/issues/4654) follow-ups (packs empty-state, stale comments, migration note) ([#4674](https://github.com/pierreb-devkit/Vue/issues/4674)) ([62eaedc](https://github.com/pierreb-devkit/Vue/commit/62eaedccd4619a3006f88c4ee720fb4daf579a3b))
* **billing:** compute gauge and weekly meter go quota-only, matching quota-threshold alerts ([#4550](https://github.com/pierreb-devkit/Vue/issues/4550)) ([7d881f6](https://github.com/pierreb-devkit/Vue/commit/7d881f62872df16b178a331ca49972dac0f62ac5)), closes [#4548](https://github.com/pierreb-devkit/Vue/issues/4548)
* **billing:** guest plan CTAs go to sign-up and return to pricing ([#4678](https://github.com/pierreb-devkit/Vue/issues/4678)) ([cf553ad](https://github.com/pierreb-devkit/Vue/commit/cf553ad6018d02816865d5bf7ef29c15ff421489))
* **billing:** move the zero-quota overage guard into BillingMeterProgressComponent ([#4554](https://github.com/pierreb-devkit/Vue/issues/4554)) ([7effea0](https://github.com/pierreb-devkit/Vue/commit/7effea0b80ff10946f76d22bb3aeffa267dbb746)), closes [#4553](https://github.com/pierreb-devkit/Vue/issues/4553)
* **billing:** render pending cancellation on the subscriptions panel ([#4551](https://github.com/pierreb-devkit/Vue/issues/4551)) ([1318444](https://github.com/pierreb-devkit/Vue/commit/131844481f345d51792beef493abb3da4e76d3a5))
* **config:** derive the apiBase() test expectation from the loaded config ([#4690](https://github.com/pierreb-devkit/Vue/issues/4690)) ([53e064f](https://github.com/pierreb-devkit/Vue/commit/53e064f6e57cf4666576a13ffb3569f8ff323247)), closes [#4689](https://github.com/pierreb-devkit/Vue/issues/4689)
* **home:** replace real third-party brand defaults with RFC-2606 placeholders ([#4623](https://github.com/pierreb-devkit/Vue/issues/4623)) ([b0de8a5](https://github.com/pierreb-devkit/Vue/commit/b0de8a51501ce7d5e49ed902df9c1d08f235a88a)), closes [Vue#4340](https://github.com/Vue/issues/4340)
* **modules:** warn on config.modules.* keys that match no registered module ([#4529](https://github.com/pierreb-devkit/Vue/issues/4529)) ([1ab89c4](https://github.com/pierreb-devkit/Vue/commit/1ab89c4b35e87750df8bb7a80c396ed2654c3bd5)), closes [#4480](https://github.com/pierreb-devkit/Vue/issues/4480) [#4480](https://github.com/pierreb-devkit/Vue/issues/4480)


### Features

* **analytics:** consent_choice on decline via PostHog cookieless mode ([#4588](https://github.com/pierreb-devkit/Vue/issues/4588)) ([319a5fd](https://github.com/pierreb-devkit/Vue/commit/319a5fdfd76708e5eba2dc65e26098cbde2cdf05)), closes [#4587](https://github.com/pierreb-devkit/Vue/issues/4587)
* **analytics:** first-touch attribution capture + consent_choice event ([#4572](https://github.com/pierreb-devkit/Vue/issues/4572)) ([c6feca7](https://github.com/pierreb-devkit/Vue/commit/c6feca703c21628112b442910a5e6e2d00497efe)), closes [#4520](https://github.com/pierreb-devkit/Vue/issues/4520)
* **auth:** optional sign.accentImage above the sign-in/sign-up title ([#4744](https://github.com/pierreb-devkit/Vue/issues/4744)) ([e7ed70f](https://github.com/pierreb-devkit/Vue/commit/e7ed70f7026ff16098ae4ab27caaa86fb7c49819))
* **auth:** optional sign.upNotice line under the sign-up form ([#4742](https://github.com/pierreb-devkit/Vue/issues/4742)) ([1689f17](https://github.com/pierreb-devkit/Vue/commit/1689f1752bc954810fa7fe587cc4636f8416d4a7)), closes [#4730](https://github.com/pierreb-devkit/Vue/issues/4730)
* **billing:** skip live plans fetch under SEO prerender + shared isPrerenderCrawl helper ([#4543](https://github.com/pierreb-devkit/Vue/issues/4543)) ([779eb10](https://github.com/pierreb-devkit/Vue/commit/779eb1082d744750b3cd0ad9cafcbde6af03e088)), closes [#4542](https://github.com/pierreb-devkit/Vue/issues/4542)
* **home:** configurable image on the not-found page ([#4743](https://github.com/pierreb-devkit/Vue/issues/4743)) ([1fe5ed4](https://github.com/pierreb-devkit/Vue/commit/1fe5ed495ae8aabea01a6a6521606b28ae68def4))
* **invitations:** shareable referral link, capture ref and show personal link ([#4754](https://github.com/pierreb-devkit/Vue/issues/4754)) ([#4756](https://github.com/pierreb-devkit/Vue/issues/4756)) ([c637db5](https://github.com/pierreb-devkit/Vue/commit/c637db5e9be093a4441c326cffaecb578b4030af))
* **seo:** serve a build-time docs API snapshot during prerender capture ([#4531](https://github.com/pierreb-devkit/Vue/issues/4531)) ([ea3e6b9](https://github.com/pierreb-devkit/Vue/commit/ea3e6b903b1b49e27b2babc83f1581ab5a559da5)), closes [#4530](https://github.com/pierreb-devkit/Vue/issues/4530) [#4530](https://github.com/pierreb-devkit/Vue/issues/4530) [#4530](https://github.com/pierreb-devkit/Vue/issues/4530) [#4530](https://github.com/pierreb-devkit/Vue/issues/4530)
* **skills:** thin store actions and crud-only module scaffold ([#4712](https://github.com/pierreb-devkit/Vue/issues/4712)) ([f54158e](https://github.com/pierreb-devkit/Vue/commit/f54158e142a1c063e218890d59a46e39c7d99480)), closes [pierreb-devkit/Vue#4711](https://github.com/pierreb-devkit/Vue/issues/4711) [pierreb-devkit/Node#4173](https://github.com/pierreb-devkit/Node/issues/4173)
* **users:** email preference switches on account page ([#4709](https://github.com/pierreb-devkit/Vue/issues/4709)) ([7f6adac](https://github.com/pierreb-devkit/Vue/commit/7f6adaca0d7cb7f7d69e3c8c658357d1ac8a38a8)), closes [#4708](https://github.com/pierreb-devkit/Vue/issues/4708) [#4459](https://github.com/pierreb-devkit/Vue/issues/4459)


### BREAKING CHANGES

* the top-level `plans`/`packs` static-content collections and the
legacy `tabs: { plans, units }` label object are removed, with no compatibility
bridge. A downstream project moves its plans and packs into `tabs[]` entries in
the same pass that absorbs this change, and sets `annualToggle: true` on each
tab billed annually. See MIGRATIONS.md.

Claude-Session: https://claude.ai/code/session_01VAeEZbYQnihV4gcnGFnc6L

* fix(billing): warn when tabs config is provided but unusable

normalizeTabs() silently fell back to the devkit demo catalogue
whenever the resolved tabs value was not a non-empty array, with no
signal — unlike the neighbouring both-slots-filled case, which
already warns. A downstream consumer still on the pre-migration
tabs: { plans, units } object shape would render demo plans and
packs on a live pricing page with nothing telling them why.

Thread whether the tabs key was explicitly present in config (vs.
simply absent) into normalizeTabs so it can warn only on an
explicit-but-unusable value, keeping the default-install path silent.

Claude-Session: https://claude.ai/code/session_01VAeEZbYQnihV4gcnGFnc6L

* fix(billing): gate pricing and checkout on the active tab's annual option

Apply the pre-merge review findings on the pricing tabs change.

- `effectiveAnnual` now gates every annual-dependent decision: the displayed
  amount, the /year period, the savings chip, and the price id that reaches
  checkout. A tab declaring `annualToggle: false` could previously still send
  an annual price id to checkout while rendering a disabled toggle.
- `resolvePlanPricing` lowercases both sides of the case-insensitive Stripe
  name fallback, so a static id like `Pro` matches a Stripe name `PRO` instead
  of silently losing its price objects and leaving checkout unavailable.
- JSDoc headers on the modified computeds.

Claude-Session: https://claude.ai/code/session_01VAeEZbYQnihV4gcnGFnc6L

* refactor(billing): name the Stripe plan match predicate

The match logic passed to `candidates.find()` moves into a named
`matchesStaticPlan()` helper carrying a full JSDoc header, leaving a
one-line callback at the call site.

Review feedback asked for a JSDoc header on the inline predicate. The
repository documents named functions rather than inline callbacks (7 of
459 array callbacks in src/ carry one), and `toAmount()` sits directly
above as that same pattern, so extracting satisfies the guideline in the
codebase's own idiom instead of introducing an outlier.

Pure refactor: no behaviour change, 2755/2755 unit tests unchanged.

Claude-Session: https://claude.ai/code/session_01VAeEZbYQnihV4gcnGFnc6L

# [2.3.0](https://github.com/pierreb-devkit/Vue/compare/v2.2.0...v2.3.0) (2026-08-01)


### Bug Fixes

* **auth,organizations:** guard soft-refresh navigation and the signout race ([#4464](https://github.com/pierreb-devkit/Vue/issues/4464)) ([6a2546e](https://github.com/pierreb-devkit/Vue/commit/6a2546eab286ebb55da0ec452162116a0ca32142)), closes [#4451](https://github.com/pierreb-devkit/Vue/issues/4451) [#4459](https://github.com/pierreb-devkit/Vue/issues/4459)
* **auth,organizations:** soft-refresh (token) at onboarding sites to prevent silent sign-out ([#4431](https://github.com/pierreb-devkit/Vue/issues/4431)) ([5d88766](https://github.com/pierreb-devkit/Vue/commit/5d887661a8ee43cdd4be4a0db7233e5efe6b47a2))
* **auth,organizations:** surface failures in org-create and email-verification flows ([#4451](https://github.com/pierreb-devkit/Vue/issues/4451)) ([b161df5](https://github.com/pierreb-devkit/Vue/commit/b161df59eb58f7ba84003889a657755467067475)), closes [#4431](https://github.com/pierreb-devkit/Vue/issues/4431) [#4447](https://github.com/pierreb-devkit/Vue/issues/4447)
* **auth:** surface requestJoin failures in the org-setup alert ([#4389](https://github.com/pierreb-devkit/Vue/issues/4389)) ([#4397](https://github.com/pierreb-devkit/Vue/issues/4397)) ([f92003d](https://github.com/pierreb-devkit/Vue/commit/f92003d5cd0ce5e3a17f8eb69ff5261b8027fca6))
* **auth:** token() soft-refresh also carries pendingRequests ([#4436](https://github.com/pierreb-devkit/Vue/issues/4436)) ([0b40e8c](https://github.com/pierreb-devkit/Vue/commit/0b40e8c97aa2089e3146a447b0a6ec009cd5ef35))
* **billing:** config-source the upgrade-prompt pricing copy ([#4465](https://github.com/pierreb-devkit/Vue/issues/4465)) ([9cb370d](https://github.com/pierreb-devkit/Vue/commit/9cb370dfe2e3400440a961d858751aad85f20bfd)), closes [#4460](https://github.com/pierreb-devkit/Vue/issues/4460)
* **billing:** meter-mode upgrade prompt copy + single-entry route ([#4410](https://github.com/pierreb-devkit/Vue/issues/4410)) ([df396cf](https://github.com/pierreb-devkit/Vue/commit/df396cf06fdd6f5c6af26355cde8dc95cb40b8c9)), closes [pricing#units](https://github.com/pricing/issues/units) [pricing#units](https://github.com/pricing/issues/units)
* **billing:** migrate default packs to the V4 pricing-card schema ([#4463](https://github.com/pierreb-devkit/Vue/issues/4463)) ([84789b8](https://github.com/pierreb-devkit/Vue/commit/84789b87118ce37da59dffbd62ba1fa63f0b2be0)), closes [pricing#units](https://github.com/pricing/issues/units) [#4458](https://github.com/pierreb-devkit/Vue/issues/4458)
* **core,organizations:** config-gate org-required header + unify first-org redirect ([#4423](https://github.com/pierreb-devkit/Vue/issues/4423)) ([7adb298](https://github.com/pierreb-devkit/Vue/commit/7adb29820a6d14eed166e5e514a9ac65dec625ba)), closes [#4421](https://github.com/pierreb-devkit/Vue/issues/4421) [#4422](https://github.com/pierreb-devkit/Vue/issues/4422)
* **core:** wire the computed theme into Vuetify so auto dark-mode works ([#4466](https://github.com/pierreb-devkit/Vue/issues/4466)) ([ed35252](https://github.com/pierreb-devkit/Vue/commit/ed35252b667b87ad3183d32b6e4c45644370e88f)), closes [#4462](https://github.com/pierreb-devkit/Vue/issues/4462)
* **prerender:** strip local server origin from captured HTML + fail-hard leak assert ([#4502](https://github.com/pierreb-devkit/Vue/issues/4502)) ([#4503](https://github.com/pierreb-devkit/Vue/issues/4503)) ([dbcf8d7](https://github.com/pierreb-devkit/Vue/commit/dbcf8d7e8e4d1750b109e9cf07fd9b4dbcc2874a))
* **skills:** flip PR to ready before waiting on CodeRabbit to avoid a draft deadlock ([#4473](https://github.com/pierreb-devkit/Vue/issues/4473)) ([a733998](https://github.com/pierreb-devkit/Vue/commit/a73399821053524b33cb3ba1b0a51565b3e972b3)), closes [#4450](https://github.com/pierreb-devkit/Vue/issues/4450)


### Features

* **billing:** pricing feature rows wrap + explicit ✗ not-included marker ([#4390](https://github.com/pierreb-devkit/Vue/issues/4390)) ([4bc2515](https://github.com/pierreb-devkit/Vue/commit/4bc2515df18ee8d7169529d4044932df1019b3f9))
* **invitations:** show invite form when user-facing invitations enabled with open signup ([#4501](https://github.com/pierreb-devkit/Vue/issues/4501)) ([daa6688](https://github.com/pierreb-devkit/Vue/commit/daa6688a4762acb9539ffbc018492885e38bc45c)), closes [#4500](https://github.com/pierreb-devkit/Vue/issues/4500)
* **skills:** /feature non-interactive invocation — structured SKIP/STOP instead of prompts ([#4455](https://github.com/pierreb-devkit/Vue/issues/4455)) ([197c5f3](https://github.com/pierreb-devkit/Vue/commit/197c5f30cbe6805f632238f7fdee821d8b560a14)), closes [#N](https://github.com/pierreb-devkit/Vue/issues/N) [#failure](https://github.com/pierreb-devkit/Vue/issues/failure) [#4454](https://github.com/pierreb-devkit/Vue/issues/4454)
* **ui:** config-overridable loader, plan-badge set, and copy strings ([#4475](https://github.com/pierreb-devkit/Vue/issues/4475)) ([688911a](https://github.com/pierreb-devkit/Vue/commit/688911adb86f788ecc5cef8d1e2f6d91d828b513)), closes [#4474](https://github.com/pierreb-devkit/Vue/issues/4474)

# [2.2.0](https://github.com/pierreb-devkit/Vue/compare/v2.1.0...v2.2.0) (2026-07-01)


### Bug Fixes

* **auth:** failed login no longer shows a 'success: Signed out' toast ([#4309](https://github.com/pierreb-devkit/Vue/issues/4309)) ([464e022](https://github.com/pierreb-devkit/Vue/commit/464e022ecc56bc1ddb195f5fe8783018bcdbf5ba)), closes [#4305](https://github.com/pierreb-devkit/Vue/issues/4305) [#4305](https://github.com/pierreb-devkit/Vue/issues/4305)
* **billing:** nav compute gauge — admin ∞ display + login refresh ([#4260](https://github.com/pierreb-devkit/Vue/issues/4260), [#4261](https://github.com/pierreb-devkit/Vue/issues/4261)) ([#4268](https://github.com/pierreb-devkit/Vue/issues/4268)) ([2e614db](https://github.com/pierreb-devkit/Vue/commit/2e614db633a1a9f150cc33e829f41a01e29af942))
* **billing:** update VProgressLinear snapshots for Vuetify 4.1.0 ([#4257](https://github.com/pierreb-devkit/Vue/issues/4257)) ([549bb39](https://github.com/pierreb-devkit/Vue/commit/549bb39fc2d143e0e10a866d938093de64fcdcfb))
* **configGuard:** warn-only by default, throw only on opt-in strict flag ([#4263](https://github.com/pierreb-devkit/Vue/issues/4263)) ([f37050f](https://github.com/pierreb-devkit/Vue/commit/f37050f43707c06bb73f4625de9733fb51327eb4)), closes [#4258](https://github.com/pierreb-devkit/Vue/issues/4258)
* **core:** center footer version badge + show backend API version ([#4275](https://github.com/pierreb-devkit/Vue/issues/4275)) ([a17795b](https://github.com/pierreb-devkit/Vue/commit/a17795bff5b9edb5c22e2defcf9c3ab0045bcc7c))
* **docs:** left-align /docs home search hero + uncap block trigger width ([#4323](https://github.com/pierreb-devkit/Vue/issues/4323)) ([b701c3d](https://github.com/pierreb-devkit/Vue/commit/b701c3dc5bc5c4be3822f35a7644ccca56ffa9a3))
* **e2e:** resolve flaky Playwright webServer boot-race ([#4378](https://github.com/pierreb-devkit/Vue/issues/4378)) ([0fc1886](https://github.com/pierreb-devkit/Vue/commit/0fc1886add36a7295969065c4c2180e99c640497)), closes [#4372](https://github.com/pierreb-devkit/Vue/issues/4372)
* **invitations:** inert referrals state when public signup is open ([#4306](https://github.com/pierreb-devkit/Vue/issues/4306)) ([b1cb7d5](https://github.com/pierreb-devkit/Vue/commit/b1cb7d547e4c428ce2a183353f4bc75b1fe5706f)), closes [pierreb-devkit/Node#3833](https://github.com/pierreb-devkit/Node/issues/3833)
* **invitations:** pre-P9 UI hardening — revoked status, admin error banner, canonical verifyInvite ([#4293](https://github.com/pierreb-devkit/Vue/issues/4293)) ([d977558](https://github.com/pierreb-devkit/Vue/commit/d977558905c84942169b1097227ea1c0d58b377d)), closes [#4291](https://github.com/pierreb-devkit/Vue/issues/4291)
* **legal:** patch happy-dom Node.prototype.nodeName for DOMPurify 3.4.8 ([#4240](https://github.com/pierreb-devkit/Vue/issues/4240)) ([#4256](https://github.com/pierreb-devkit/Vue/issues/4256)) ([f0b0e41](https://github.com/pierreb-devkit/Vue/commit/f0b0e412b7da4c63f1b11b4a2ce68a8626631555))
* **skills/update-stack:** switch drift gate scan to git diff (catches missing-locally case) ([#4244](https://github.com/pierreb-devkit/Vue/issues/4244)) ([32bd2d3](https://github.com/pierreb-devkit/Vue/commit/32bd2d37963b76a3ca869157cc5db49bdcb488be)), closes [#4233](https://github.com/pierreb-devkit/Vue/issues/4233)
* **theme:** re-apply OS theme post-hydration when dark='auto' (prerender light-lock) ([#4262](https://github.com/pierreb-devkit/Vue/issues/4262)) ([9aa74cf](https://github.com/pierreb-devkit/Vue/commit/9aa74cf6fdbbc9f8ff5af4cc6a5d27db42e288d1)), closes [#4230](https://github.com/pierreb-devkit/Vue/issues/4230)
* **ui:** invitations/org surfaces polish — app-level nudge, toolbar slot, card rhythm ([#4301](https://github.com/pierreb-devkit/Vue/issues/4301)) ([d203d84](https://github.com/pierreb-devkit/Vue/commit/d203d84bb737b9c6399b17ed72f830dc98aac2ec)), closes [#toolbar](https://github.com/pierreb-devkit/Vue/issues/toolbar) [#toolbar](https://github.com/pierreb-devkit/Vue/issues/toolbar)
* Vue low-severity security hardening bundle (tabnabbing, href scheme, console creds, headers, npm ci, stale key) ([#4316](https://github.com/pierreb-devkit/Vue/issues/4316)) ([9b21450](https://github.com/pierreb-devkit/Vue/commit/9b2145064434b49d560a2abf723173085701649e))


### Features

* **admin:** activation-aware tabs, readiness badge, activity search, invite copy-link ([#4308](https://github.com/pierreb-devkit/Vue/issues/4308)) ([da419ac](https://github.com/pierreb-devkit/Vue/commit/da419acaf7437f31dbcc7d9f1893eab621e49ccb)), closes [#4295](https://github.com/pierreb-devkit/Vue/issues/4295) [#4297](https://github.com/pierreb-devkit/Vue/issues/4297) [pierreb-devkit/Node#3836](https://github.com/pierreb-devkit/Node/issues/3836) [#4296](https://github.com/pierreb-devkit/Vue/issues/4296) [pierreb-devkit/Node#3834](https://github.com/pierreb-devkit/Node/issues/3834)
* **app/router:** add registerDownstreamRoutes extension hook for downstream route injection ([#4242](https://github.com/pierreb-devkit/Vue/issues/4242)) ([54358f0](https://github.com/pierreb-devkit/Vue/commit/54358f008d6ffa147da0b3e597c63dca3b4360c6))
* **auth:** add beta seat getters to auth store ([#4229](https://github.com/pierreb-devkit/Vue/issues/4229)) ([0560aab](https://github.com/pierreb-devkit/Vue/commit/0560aabb5854c498983ef73a0a0186666d091560))
* **auth:** reframe post-signup org-setup step as friendly workspace setup ([#4373](https://github.com/pierreb-devkit/Vue/issues/4373)) ([27ec893](https://github.com/pierreb-devkit/Vue/commit/27ec893f4317f71d51ac96c4a05b9337e3c3992e))
* **billing:** grouped feature sections + plan inheritance on pricing cards ([#4382](https://github.com/pierreb-devkit/Vue/issues/4382)) ([ded622b](https://github.com/pierreb-devkit/Vue/commit/ded622b373716e529a484edbd42ad1ece9dd734a))
* **billing:** surface capacity equivalences on the nav compute gauge ([#4350](https://github.com/pierreb-devkit/Vue/issues/4350)) ([dfeef01](https://github.com/pierreb-devkit/Vue/commit/dfeef010eb6d03e6f1a34c127a6be5e4d4335148)), closes [#4349](https://github.com/pierreb-devkit/Vue/issues/4349)
* **configGuard:** block dev-host/port leak into production config ([#4235](https://github.com/pierreb-devkit/Vue/issues/4235)) ([10c3f17](https://github.com/pierreb-devkit/Vue/commit/10c3f17cf9450d15fac55a1b1bb654be54ae4cb0)), closes [#949](https://github.com/pierreb-devkit/Vue/issues/949) [pierreb-projects/infra#38](https://github.com/pierreb-projects/infra/issues/38) [#949](https://github.com/pierreb-devkit/Vue/issues/949) [trawl_vue#949](https://github.com/trawl_vue/issues/949)
* **core+home+tasks:** promote 4 generic improvements from trawl downstream ([#4239](https://github.com/pierreb-devkit/Vue/issues/4239)) ([a00caa5](https://github.com/pierreb-devkit/Vue/commit/a00caa5eaa132ba79e267615ef30655766b3b408))
* **docs:** cross-guide #anchor link rewrite in the article renderer ([#4343](https://github.com/pierreb-devkit/Vue/issues/4343)) ([a89331c](https://github.com/pierreb-devkit/Vue/commit/a89331c99e229f3ba120c3e3874ced4b993646c7)), closes [#anchor](https://github.com/pierreb-devkit/Vue/issues/anchor) [#4334](https://github.com/pierreb-devkit/Vue/issues/4334)
* **docs:** in-app docs module (/docs) + docs-aware SEO (flag-gated, default off) ([#4319](https://github.com/pierreb-devkit/Vue/issues/4319)) ([32e3948](https://github.com/pierreb-devkit/Vue/commit/32e3948b04cdd5c2148e80be129acc744c23997a)), closes [#1](https://github.com/pierreb-devkit/Vue/issues/1) [#2](https://github.com/pierreb-devkit/Vue/issues/2) [#3](https://github.com/pierreb-devkit/Vue/issues/3) [#4](https://github.com/pierreb-devkit/Vue/issues/4) [#5](https://github.com/pierreb-devkit/Vue/issues/5) [#6](https://github.com/pierreb-devkit/Vue/issues/6) [#7](https://github.com/pierreb-devkit/Vue/issues/7) [#8](https://github.com/pierreb-devkit/Vue/issues/8) [#9](https://github.com/pierreb-devkit/Vue/issues/9) [#11](https://github.com/pierreb-devkit/Vue/issues/11) [#4310](https://github.com/pierreb-devkit/Vue/issues/4310)
* **docs:** link the OpenAPI reference from the docs nav ([#4330](https://github.com/pierreb-devkit/Vue/issues/4330)) ([1b5c8dd](https://github.com/pierreb-devkit/Vue/commit/1b5c8dd017fcc0b152ee9719fc3dab8236dfdeec))
* **footer:** display app version from DEVKIT_VUE_app_version build-arg ([#4259](https://github.com/pierreb-devkit/Vue/issues/4259)) ([#4267](https://github.com/pierreb-devkit/Vue/issues/4267)) ([14fe314](https://github.com/pierreb-devkit/Vue/commit/14fe314071a6bebc6d0034db78c94f7cf2b0bcce))
* **home+auth:** promote external-link safety + org-setup error UX from trawl ([#4237](https://github.com/pierreb-devkit/Vue/issues/4237)) ([8e0be0f](https://github.com/pierreb-devkit/Vue/commit/8e0be0f09a10b21b8b32912c106f2092ad093cd4)), closes [pierreb-projects/infra#38](https://github.com/pierreb-projects/infra/issues/38)
* **invitations:** referrals summary + rewards placeholder on account view (P8b) ([#4292](https://github.com/pierreb-devkit/Vue/issues/4292)) ([1c0db9d](https://github.com/pierreb-devkit/Vue/commit/1c0db9dab301f0faaf465e05d95863401a30bf78)), closes [#5](https://github.com/pierreb-devkit/Vue/issues/5) [#4282](https://github.com/pierreb-devkit/Vue/issues/4282)
* **invitations:** standalone Vue module + account Referrals tab + router gap-fixes (P6) ([#4289](https://github.com/pierreb-devkit/Vue/issues/4289)) ([4366fa2](https://github.com/pierreb-devkit/Vue/commit/4366fa2fe4127fb28df096eb3f6254e9f6966cbc))
* **organizations:** add-member UI + pending-invitations list + accept (P5b) ([#4288](https://github.com/pierreb-devkit/Vue/issues/4288)) ([96b5b14](https://github.com/pierreb-devkit/Vue/commit/96b5b14c31b905ae37d7486fb682bf6c68bc4cc7)), closes [#4281](https://github.com/pierreb-devkit/Vue/issues/4281)
* **organizations:** owner_add lifecycle surfaces + signup error detail ([#4307](https://github.com/pierreb-devkit/Vue/issues/4307)) ([e70dbf7](https://github.com/pierreb-devkit/Vue/commit/e70dbf75896c31788db1c6d41fc9da61891e2587)), closes [pierreb-devkit/Node#3831](https://github.com/pierreb-devkit/Node/issues/3831) [pierreb-devkit/Node#3832](https://github.com/pierreb-devkit/Node/issues/3832)
* **seo:** config-driven llms.txt generator in seo-static plugin ([#4274](https://github.com/pierreb-devkit/Vue/issues/4274)) ([e9cedad](https://github.com/pierreb-devkit/Vue/commit/e9cedadf90889c965e35ba6e181e1e01191bd7b8)), closes [#4269](https://github.com/pierreb-devkit/Vue/issues/4269)
* **seo:** per-route self-referential canonical + og:url ([#4338](https://github.com/pierreb-devkit/Vue/issues/4338)) ([94234ff](https://github.com/pierreb-devkit/Vue/commit/94234ffc9c5f12c18a7e2093c09d80cc03bd88e5))
* **skills/update-stack:** drop ledger condition + auto-derive scan list ([#4232](https://github.com/pierreb-devkit/Vue/issues/4232)) ([7be1220](https://github.com/pierreb-devkit/Vue/commit/7be1220732b12edec7ac93e0b5ad73c27a2a5555)), closes [#4231](https://github.com/pierreb-devkit/Vue/issues/4231) [infra#37](https://github.com/infra/issues/37)

# [2.1.0](https://github.com/pierreb-devkit/Vue/compare/v2.0.0...v2.1.0) (2026-06-01)


### Bug Fixes

* **billing:** 4 pricing page bugs (signed-in features, hero bg, truncation, guest CTA) ([#4123](https://github.com/pierreb-devkit/Vue/issues/4123)) ([bd399bd](https://github.com/pierreb-devkit/Vue/commit/bd399bd8b0507ecd3dbf86354d9d7fd2aa5e2909))
* **billing:** add aria-expanded + touch support to BillingComputeGauge components ([#4181](https://github.com/pierreb-devkit/Vue/issues/4181)) ([7e7fa97](https://github.com/pierreb-devkit/Vue/commit/7e7fa97ec4136d4b10d0a7f3dec00cbf84fb1ae3))
* **billing:** billing UX hardening — 5 reliability fixes ([#4079](https://github.com/pierreb-devkit/Vue/issues/4079)) ([dd62b3d](https://github.com/pierreb-devkit/Vue/commit/dd62b3d064a273eda20bc85bc252eb0d7f6a2a72)), closes [#4078](https://github.com/pierreb-devkit/Vue/issues/4078)
* **billing:** canonical FA6 icons + meterError lifecycle + reject URL credentials ([#4082](https://github.com/pierreb-devkit/Vue/issues/4082)) ([be16045](https://github.com/pierreb-devkit/Vue/commit/be16045aaa8280755385b17d3b9171e317f7ad88)), closes [#4081](https://github.com/pierreb-devkit/Vue/issues/4081)
* **billing:** clear intentId on Stripe cancel-redirect ([#4085](https://github.com/pierreb-devkit/Vue/issues/4085)) ([11be9ab](https://github.com/pierreb-devkit/Vue/commit/11be9ab505289adb71a405be49b0325faa88b99d))
* **billing:** drop empty overage aria-live div + add fr overDetail key ([#4142](https://github.com/pierreb-devkit/Vue/issues/4142)) ([10e5d81](https://github.com/pierreb-devkit/Vue/commit/10e5d817b257ccc77f1db89fe762cbab7b72f0c8))
* **billing:** i18n migration + Intl.NumberFormat USD (audit Codex P1) ([#4069](https://github.com/pierreb-devkit/Vue/issues/4069)) ([3d3a4f6](https://github.com/pierreb-devkit/Vue/commit/3d3a4f6ee4f940d56b4bcc2fce33e478aff57623))
* **billing:** mega vue hardening v3 — UX + design + a11y + V4 ([#4063](https://github.com/pierreb-devkit/Vue/issues/4063)) ([802cbc4](https://github.com/pierreb-devkit/Vue/commit/802cbc4c086c6685b84e34a6359730f3853dd8d4))
* **billing:** send {} body on portal POST to satisfy Zod PortalRequest schema ([#4137](https://github.com/pierreb-devkit/Vue/issues/4137)) ([bf6b9c8](https://github.com/pierreb-devkit/Vue/commit/bf6b9c88e1138ea97a7715fad8e5a5ceb531cc42))
* **billing:** send intentId UUID to close extras double-charge window ([#4084](https://github.com/pierreb-devkit/Vue/issues/4084)) ([3e27c4c](https://github.com/pierreb-devkit/Vue/commit/3e27c4c45863b449ef28944560da11f710d93a85))
* **billing:** subscription state safety + webhook lag polling (audit Codex P1) ([#4068](https://github.com/pierreb-devkit/Vue/issues/4068)) ([328700b](https://github.com/pierreb-devkit/Vue/commit/328700bde0eeed85ebd2fb9ee587379edb642ec9))
* **billing:** surface meterError + remove dead 409 dialog from subscriptions ([#4081](https://github.com/pierreb-devkit/Vue/issues/4081)) ([61f5d53](https://github.com/pierreb-devkit/Vue/commit/61f5d53695afeac2bc9e0301845ee24f146693a1))
* **billing:** V5 polish — F5 polling recovery + visibility refetch + i18n residual + locale null-guard ([#4070](https://github.com/pierreb-devkit/Vue/issues/4070)) ([4908adb](https://github.com/pierreb-devkit/Vue/commit/4908adbbef55babedc0756381e6d02c06a71a1bd))
* **billing:** V6 polish — sessionStorage guard + locale BCP47 + i18n plural + NaN guard ([#4076](https://github.com/pierreb-devkit/Vue/issues/4076)) ([2ad018c](https://github.com/pierreb-devkit/Vue/commit/2ad018c660ec091967bce5ba991928a62a4a61eb))
* **build:** drop ARG defaults for analytics_* + filter empty env vars ([#4112](https://github.com/pierreb-devkit/Vue/issues/4112)) ([afd336e](https://github.com/pierreb-devkit/Vue/commit/afd336e402ec8c1ee4fb2b2d7871b4aa70ac9935)), closes [Vue#4110](https://github.com/Vue/issues/4110) [pierreb-devkit/Vue#4110](https://github.com/pierreb-devkit/Vue/issues/4110)
* **build:** restore Layer 5 empty-string env override (revert [#4112](https://github.com/pierreb-devkit/Vue/issues/4112) part 2) ([c9aa9e6](https://github.com/pierreb-devkit/Vue/commit/c9aa9e6d43eeb81c9189c106b8f9b80fd395c546)), closes [Vue#4110](https://github.com/Vue/issues/4110) [Vue#4110](https://github.com/Vue/issues/4110)
* **core:** pin CorePageHeader to content size in flex-column contexts ([#4210](https://github.com/pierreb-devkit/Vue/issues/4210)) ([e182512](https://github.com/pierreb-devkit/Vue/commit/e182512a6e770fc6a0032c28ebb43337f7a5ac66)), closes [#4202](https://github.com/pierreb-devkit/Vue/issues/4202)
* **layout:** route /pricing outside app shell — no drawer offset on signed-in ([#4124](https://github.com/pierreb-devkit/Vue/issues/4124)) ([d862fbb](https://github.com/pierreb-devkit/Vue/commit/d862fbbfe29cab657ce7dab32172f9f7a207e59e))
* **legal:** cookie banner UA-detection + appName fallback to app.title ([#4113](https://github.com/pierreb-devkit/Vue/issues/4113)) ([04cc70a](https://github.com/pierreb-devkit/Vue/commit/04cc70abf645d6f99a811793510146e000d43fda)), closes [#4109](https://github.com/pierreb-devkit/Vue/issues/4109)
* **legal:** cookie consent + footer polish (5 QA bugs) ([#4098](https://github.com/pierreb-devkit/Vue/issues/4098)) ([a9bf0a3](https://github.com/pierreb-devkit/Vue/commit/a9bf0a3f0e4080c4cb63baaf1df31de437ae9e5d))
* **legal:** gate cookie banner on isMounted to prevent prerender hydration double-render ([#4109](https://github.com/pierreb-devkit/Vue/issues/4109)) ([3198e48](https://github.com/pierreb-devkit/Vue/commit/3198e48877c13ebda62672bcab99efc041d735e3)), closes [#app](https://github.com/pierreb-devkit/Vue/issues/app)
* **router:** redirect authenticated users to config.sign.route instead of hardcoded '/' ([#4088](https://github.com/pierreb-devkit/Vue/issues/4088)) ([ca9094e](https://github.com/pierreb-devkit/Vue/commit/ca9094e7919b12fc26949fd7328498fd75e619d9)), closes [#4083](https://github.com/pierreb-devkit/Vue/issues/4083)
* **tasks:** propagate store errors so views gate navigation on success ([#4221](https://github.com/pierreb-devkit/Vue/issues/4221)) ([b029d39](https://github.com/pierreb-devkit/Vue/commit/b029d39370032c1b6939da5ff3accc37261e7937)), closes [#4218](https://github.com/pierreb-devkit/Vue/issues/4218)
* **ui:** chrome convergence — restore section title + surface backgrounds + homogeneous gutter ([#4188](https://github.com/pierreb-devkit/Vue/issues/4188)) ([1e5fdf1](https://github.com/pierreb-devkit/Vue/commit/1e5fdf1ce276b7dd01e91b9e27b15f72062dbd2d))
* **users:** re-apply route tab when serverConfig.billing arrives async ([#4138](https://github.com/pierreb-devkit/Vue/issues/4138)) ([87cc7b2](https://github.com/pierreb-devkit/Vue/commit/87cc7b292245340b4a6b82f8f58268bc45d766c8))
* **users:** refetch billing subscription on auth state change ([#4125](https://github.com/pierreb-devkit/Vue/issues/4125)) ([5a3425a](https://github.com/pierreb-devkit/Vue/commit/5a3425a075e928de88dbd00d759c327ceea2196f))


### Features

* **admin:** invitations management tab ([#4217](https://github.com/pierreb-devkit/Vue/issues/4217)) ([61ad86c](https://github.com/pierreb-devkit/Vue/commit/61ad86ca64924e83592960f61041e787b008334b)), closes [invitedBy/#actions](https://github.com/pierreb-devkit/Vue/issues/actions)
* **analytics:** add identify and reset helpers, wire auth store ([#4104](https://github.com/pierreb-devkit/Vue/issues/4104)) ([c4d8b87](https://github.com/pierreb-devkit/Vue/commit/c4d8b872024f63f0dcb263379a7d15a3f79f75af))
* **auth:** invite-gated signup UI ([#4212](https://github.com/pierreb-devkit/Vue/issues/4212)) ([d17a841](https://github.com/pierreb-devkit/Vue/commit/d17a8411da8907f40b70d0791909b7756d41708c))
* **billing:** add 'Manage subscription' footer link in meterDrawer ([#4056](https://github.com/pierreb-devkit/Vue/issues/4056)) ([#4057](https://github.com/pierreb-devkit/Vue/issues/4057)) ([7d494af](https://github.com/pierreb-devkit/Vue/commit/7d494af344fad57cc2fefef41416ca91a66d5ceb))
* **billing:** align packs.component on BillingCardComponent (V4 unified schema) ([#4147](https://github.com/pierreb-devkit/Vue/issues/4147)) ([7f5dd41](https://github.com/pierreb-devkit/Vue/commit/7f5dd414eb67ebc2df0f76f60c35eb6c9d5f3318))
* **billing:** combined pool gauge + linear breakdown bars + alerts cleanup ([f5034b1](https://github.com/pierreb-devkit/Vue/commit/f5034b1e8de8f224462620522b5622e1f6cc7d68))
* **billing:** config-driven static-content resolver (no file replace) ([e95d944](https://github.com/pierreb-devkit/Vue/commit/e95d94463c380d1238f6b5d8a773653911742131))
* **billing:** expose netRemainingRaw + overage in useMeter for negative quota display ([#4061](https://github.com/pierreb-devkit/Vue/issues/4061)) ([111e64b](https://github.com/pierreb-devkit/Vue/commit/111e64b7654ca4d5ece6fe1da0dd925a352bbde5)), closes [#4060](https://github.com/pierreb-devkit/Vue/issues/4060)
* **billing:** meter gauges display % primary, compute units in overflow tooltip ([#4139](https://github.com/pierreb-devkit/Vue/issues/4139)) ([50498ba](https://github.com/pierreb-devkit/Vue/commit/50498ba472314756920258f456bb1aeaa55b3bab))
* **billing:** meter UX refonte — drop drawer + subscriptions tab ([#4059](https://github.com/pierreb-devkit/Vue/issues/4059)) ([891b5ae](https://github.com/pierreb-devkit/Vue/commit/891b5ae3d943ed7b3175c6d7ed63c36bf38aec55)), closes [#subscriptions](https://github.com/pierreb-devkit/Vue/issues/subscriptions) [#1](https://github.com/pierreb-devkit/Vue/issues/1) [#2](https://github.com/pierreb-devkit/Vue/issues/2) [#3](https://github.com/pierreb-devkit/Vue/issues/3) [#4](https://github.com/pierreb-devkit/Vue/issues/4)
* **billing:** post-grant upgrade prompt variant for depleted signupGrant ([#4128](https://github.com/pierreb-devkit/Vue/issues/4128)) ([0ae8558](https://github.com/pierreb-devkit/Vue/commit/0ae8558957a0a63e47006d2b8edd0319bca460b9))
* **billing:** pricing page redesign — multi-mode + auto-savings + sectioned features + FAQ ([#4102](https://github.com/pierreb-devkit/Vue/issues/4102)) ([2c83ab6](https://github.com/pierreb-devkit/Vue/commit/2c83ab60aefa2cbdaa22c21460139ad28564263d))
* **billing:** pricingCard Free CTA — 'Sign up' for guests, route to /signup ([#4106](https://github.com/pierreb-devkit/Vue/issues/4106)) ([cc92ac8](https://github.com/pierreb-devkit/Vue/commit/cc92ac84ea4d153e33879398a692ac58b4945c2b))
* **billing:** redesign Subscriptions view to match user-tabs aesthetic ([#4127](https://github.com/pierreb-devkit/Vue/issues/4127)) ([15fd466](https://github.com/pierreb-devkit/Vue/commit/15fd466c4539ff9f511051587d43d015b41e55de))
* **billing:** relocate billing under Organization settings ([#4175](https://github.com/pierreb-devkit/Vue/issues/4175)) ([1f36137](https://github.com/pierreb-devkit/Vue/commit/1f361376f60b35dc31ba0df1593236b1446c6e01))
* **billing:** sidenav compute gauge above sign-out row (meter mode) ([#4126](https://github.com/pierreb-devkit/Vue/issues/4126)) ([fe1497f](https://github.com/pierreb-devkit/Vue/commit/fe1497f73bb970f75c9c5e4b58d3af21629f1848))
* **billing:** sidenav compute gauge redesign — button-shape above sign-out row ([#4140](https://github.com/pierreb-devkit/Vue/issues/4140)) ([9d3a090](https://github.com/pierreb-devkit/Vue/commit/9d3a09017c3192cf9639bf5f2529a12a9eb42d95))
* **billing:** sidenav compute gauge revamp — v-progress-circular + v-tooltip ([#4144](https://github.com/pierreb-devkit/Vue/issues/4144)) ([5d60f1b](https://github.com/pierreb-devkit/Vue/commit/5d60f1b2c6ac7dc8f260c9d2709b35da85bfe55b)), closes [#prepend](https://github.com/pierreb-devkit/Vue/issues/prepend)
* **billing:** subscriptions view 2-col layout — drop dup bar, CTA to /pricing#units ([#4141](https://github.com/pierreb-devkit/Vue/issues/4141)) ([b7ef516](https://github.com/pierreb-devkit/Vue/commit/b7ef5168c740bbed6428c114c8257527401afce5)), closes [pricing#units](https://github.com/pricing/issues/units)
* **billing:** unified BillingCardComponent + annual toggle disabled state ([#4146](https://github.com/pierreb-devkit/Vue/issues/4146)) ([474bb11](https://github.com/pierreb-devkit/Vue/commit/474bb1154c2f0cfb2ce3132fd025c8adbe510f2e))
* **billing:** unified BillingCardComponent + annual toggle disabled state ([#4149](https://github.com/pierreb-devkit/Vue/issues/4149)) ([d1403ff](https://github.com/pierreb-devkit/Vue/commit/d1403ffb01c32769a47eeb8747f86e5eaaa92c3e))
* **billing:** v4 hardening + Phase 3 polish — equivalences chips + UX gaps + a11y ([#4066](https://github.com/pierreb-devkit/Vue/issues/4066)) ([dd40b2a](https://github.com/pierreb-devkit/Vue/commit/dd40b2aba494ba4af65b32546ff479b903ca20c4))
* **billing:** wire netRemainingRaw + overage into devkit components ([#4062](https://github.com/pierreb-devkit/Vue/issues/4062)) ([61d6897](https://github.com/pierreb-devkit/Vue/commit/61d6897bcd1ba17de1dd6510f834e616d2ceff7f)), closes [#4061](https://github.com/pierreb-devkit/Vue/issues/4061)
* **core:** reusable PageTabs component + Account view refactor ([#4183](https://github.com/pierreb-devkit/Vue/issues/4183)) ([dc2504a](https://github.com/pierreb-devkit/Vue/commit/dc2504a11ba08791697820db3351509f3eb46db1))
* **core:** unified logo+title lockup in header and sidenav ([#4086](https://github.com/pierreb-devkit/Vue/issues/4086)) ([ec457db](https://github.com/pierreb-devkit/Vue/commit/ec457db160fff74e695997d11f1b1efed84882b9)), closes [#4083](https://github.com/pierreb-devkit/Vue/issues/4083)
* **feature:** read ERRORS.md in Phase 0 before coding ([#4089](https://github.com/pierreb-devkit/Vue/issues/4089)) ([ddf8f60](https://github.com/pierreb-devkit/Vue/commit/ddf8f60a063927708712ff99634acff9ce6fa0a6))
* **legal:** Add legal module + cookie consent (RGPD) ([#4097](https://github.com/pierreb-devkit/Vue/issues/4097)) ([595e6c4](https://github.com/pierreb-devkit/Vue/commit/595e6c45aa623edc81877754f8c6f4f37fe5a777)), closes [#3204116570](https://github.com/pierreb-devkit/Vue/issues/3204116570) [#3204116650](https://github.com/pierreb-devkit/Vue/issues/3204116650) [#1](https://github.com/pierreb-devkit/Vue/issues/1) [#19](https://github.com/pierreb-devkit/Vue/issues/19) [#18](https://github.com/pierreb-devkit/Vue/issues/18) [#13](https://github.com/pierreb-devkit/Vue/issues/13) [#11](https://github.com/pierreb-devkit/Vue/issues/11) [#18](https://github.com/pierreb-devkit/Vue/issues/18) [#3](https://github.com/pierreb-devkit/Vue/issues/3) [#10](https://github.com/pierreb-devkit/Vue/issues/10) [#12](https://github.com/pierreb-devkit/Vue/issues/12) [#14](https://github.com/pierreb-devkit/Vue/issues/14) [#15](https://github.com/pierreb-devkit/Vue/issues/15) [#17](https://github.com/pierreb-devkit/Vue/issues/17) [#20](https://github.com/pierreb-devkit/Vue/issues/20) [#4](https://github.com/pierreb-devkit/Vue/issues/4) [#5](https://github.com/pierreb-devkit/Vue/issues/5) [#6](https://github.com/pierreb-devkit/Vue/issues/6) [#7](https://github.com/pierreb-devkit/Vue/issues/7) [#8](https://github.com/pierreb-devkit/Vue/issues/8) [#9](https://github.com/pierreb-devkit/Vue/issues/9) [#16](https://github.com/pierreb-devkit/Vue/issues/16) [#3](https://github.com/pierreb-devkit/Vue/issues/3) [#16](https://github.com/pierreb-devkit/Vue/issues/16) [#22](https://github.com/pierreb-devkit/Vue/issues/22)
* **legal:** liquid glass cookie banner — Vuetify-only with friendlier copy ([#4115](https://github.com/pierreb-devkit/Vue/issues/4115)) ([3d74789](https://github.com/pierreb-devkit/Vue/commit/3d74789d8b3aa1ce753d6119391e09de592171ce)), closes [#4114](https://github.com/pierreb-devkit/Vue/issues/4114)
* **monitoring:** single-source PostHog Error Tracking (drop Sentry) ([#4118](https://github.com/pierreb-devkit/Vue/issues/4118)) ([82dfca6](https://github.com/pierreb-devkit/Vue/commit/82dfca695a7645eaf0320f8f530a3122cf98d48b))
* **organizations:** add Organization tab + rename General route to tab-addressable ([#4184](https://github.com/pierreb-devkit/Vue/issues/4184)) ([fdfbf0b](https://github.com/pierreb-devkit/Vue/commit/fdfbf0b9e23f2373b6cb701f18ab2ec434a0c8c5))
* **organizations:** soft suggestedJoin onboarding banner + recovery-screen copy ([#4176](https://github.com/pierreb-devkit/Vue/issues/4176)) ([25a3ceb](https://github.com/pierreb-devkit/Vue/commit/25a3ceb44d921c5277da846430960400c5582b40))
* **seo:** enrich seoInjectPlugin — multi-schemas + rich SoftwareApplication + themeColor ([#4092](https://github.com/pierreb-devkit/Vue/issues/4092)) ([#4111](https://github.com/pierreb-devkit/Vue/issues/4111)) ([7f8bd09](https://github.com/pierreb-devkit/Vue/commit/7f8bd0968a201281e09cf76bb35a6b463338a02f))
* **skill/feature:** add Phase 0.0 issue claim-on-start ([#4117](https://github.com/pierreb-devkit/Vue/issues/4117)) ([a582430](https://github.com/pierreb-devkit/Vue/commit/a582430d6fbb4e27ed27980d9e96fc359cfcde12))
* **skills/update-stack:** block on undeclared drift vs upstream ([#4228](https://github.com/pierreb-devkit/Vue/issues/4228)) ([ab8ee68](https://github.com/pierreb-devkit/Vue/commit/ab8ee68b68d82876f4786254100e03f3cb19a146)), closes [#4227](https://github.com/pierreb-devkit/Vue/issues/4227)
* **users:** subs full-width + delete account danger zone + halo full-bleed fix ([#4143](https://github.com/pierreb-devkit/Vue/issues/4143)) ([981f073](https://github.com/pierreb-devkit/Vue/commit/981f073a3ec94ed07779a4770550c2c6cf3b2aef))

# [2.0.0](https://github.com/pierreb-devkit/Vue/compare/v1.5.0...v2.0.0) (2026-05-01)


* feat(admin)!: render extra tabs as inline nested routes ([e5ebea9](https://github.com/pierreb-devkit/Vue/commit/e5ebea9f9fd48882fd0af582ba26e3f34a4ec07a)), closes [#3955](https://github.com/pierreb-devkit/Vue/issues/3955)


### Bug Fixes

* **admin:** frame Readiness & Activity tabs to match Users/Organizations ([#3987](https://github.com/pierreb-devkit/Vue/issues/3987)) ([73c7527](https://github.com/pierreb-devkit/Vue/commit/73c7527859885e152b30c71e161d776f7805cc84))
* **admin:** nav label, activeTab sync, tighter tab-route validation ([39f2eac](https://github.com/pierreb-devkit/Vue/commit/39f2eac2d0c4f9596c8831111e2647812e5156b3))
* **admin:** prevent toggleUserRole from erasing user fields ([#3995](https://github.com/pierreb-devkit/Vue/issues/3995)) ([d469759](https://github.com/pierreb-devkit/Vue/commit/d469759d98a83f7b29eba4ddf1b9991e18534e3e)), closes [#3993](https://github.com/pierreb-devkit/Vue/issues/3993) [#3993](https://github.com/pierreb-devkit/Vue/issues/3993)
* **audit:** security fixes — SVG XSS, router guard, admin errors, docs config ([#3880](https://github.com/pierreb-devkit/Vue/issues/3880)) ([b57d8fc](https://github.com/pierreb-devkit/Vue/commit/b57d8fc1bcdb12856dc8799adfcc2f58198a5704)), closes [#3876](https://github.com/pierreb-devkit/Vue/issues/3876) [#3877](https://github.com/pierreb-devkit/Vue/issues/3877) [#3878](https://github.com/pierreb-devkit/Vue/issues/3878) [#3879](https://github.com/pierreb-devkit/Vue/issues/3879) [#3877](https://github.com/pierreb-devkit/Vue/issues/3877)
* **auth,admin:** structured logging + remove stale TODOs ([#3919](https://github.com/pierreb-devkit/Vue/issues/3919)) ([2b52c28](https://github.com/pierreb-devkit/Vue/commit/2b52c28e902bb95fd5e9d9b41bc6fa9b46009be2))
* **auth:** call backend signout to clear httpOnly TOKEN cookie ([#4018](https://github.com/pierreb-devkit/Vue/issues/4018)) ([6b04471](https://github.com/pierreb-devkit/Vue/commit/6b0447189a45182f7af4e6a5744bac00bb7b819d)), closes [#3502](https://github.com/pierreb-devkit/Vue/issues/3502)
* **auth:** show loader on oAuth callback, surface token() errors ([#4017](https://github.com/pierreb-devkit/Vue/issues/4017)) ([#4019](https://github.com/pierreb-devkit/Vue/issues/4019)) ([a60d1b9](https://github.com/pierreb-devkit/Vue/commit/a60d1b9e16fb4a8da8a15b7a7cd0defa51bf6236))
* **auth:** tolerate canonical + legacy + plain-string OAuth error payloads ([#4022](https://github.com/pierreb-devkit/Vue/issues/4022)) ([89fa807](https://github.com/pierreb-devkit/Vue/commit/89fa807362606f865f2232e1c08c1388727a8028)), closes [#3495](https://github.com/pierreb-devkit/Vue/issues/3495) [pre-#3513](https://github.com/pre-/issues/3513) [#4021](https://github.com/pierreb-devkit/Vue/issues/4021) [#4021](https://github.com/pierreb-devkit/Vue/issues/4021)
* **avatar:** snap size to backend sharp whitelist ([#3973](https://github.com/pierreb-devkit/Vue/issues/3973)) ([c6f59d9](https://github.com/pierreb-devkit/Vue/commit/c6f59d937e6f83069040b1ade28006dcf2223df2)), closes [#3972](https://github.com/pierreb-devkit/Vue/issues/3972)
* **billing:** cumulative review — loading race + unconditional useMeter + cleanup ([#4043](https://github.com/pierreb-devkit/Vue/issues/4043)) ([3ff56ba](https://github.com/pierreb-devkit/Vue/commit/3ff56ba9586a7ac535bf862f346b5f0cba8e5252))
* **billing:** replace networkidle with domcontentloaded in pricing E2E tests ([#3858](https://github.com/pierreb-devkit/Vue/issues/3858)) ([b468027](https://github.com/pierreb-devkit/Vue/commit/b468027377b5c92dfb11442c2cebf2ec0cc0456d)), closes [#3848](https://github.com/pierreb-devkit/Vue/issues/3848)
* **billing:** use named import for plans, add migration note for billing.config.js rename ([162689d](https://github.com/pierreb-devkit/Vue/commit/162689dc78023142bcff43c7c4897507b6d5695f))
* **config:** fix layer numbering and clarify downstream README instructions ([3c7c918](https://github.com/pierreb-devkit/Vue/commit/3c7c91807c41bd2eb5007e4e333b129cd7fe3f47))
* **config:** guard loadModuleConfigs against array default exports ([#3908](https://github.com/pierreb-devkit/Vue/issues/3908)) ([0c215a0](https://github.com/pierreb-devkit/Vue/commit/0c215a0712d719467f2bf84b75c474d133012713)), closes [#3900](https://github.com/pierreb-devkit/Vue/issues/3900)
* **config:** rename billing.config.js to billing.development.config.js ([394efaa](https://github.com/pierreb-devkit/Vue/commit/394efaac09b84645cd1a23720a90f13adcec4f61))
* **developers:** remove orphan developers module (no backend) ([#3909](https://github.com/pierreb-devkit/Vue/issues/3909)) ([8e1b440](https://github.com/pierreb-devkit/Vue/commit/8e1b44050fb0ad3ecaf9f74977cbc27440454cfe))
* **e2e:** eliminate flaky Vite cold-start race on ARC runners ([#3918](https://github.com/pierreb-devkit/Vue/issues/3918)) ([534c7a7](https://github.com/pierreb-devkit/Vue/commit/534c7a796a61c59fd92f447e162360d7aee59cb1)), closes [#3917](https://github.com/pierreb-devkit/Vue/issues/3917)
* **features:** remount carousel cards on step change to replay SVG animations ([#3887](https://github.com/pierreb-devkit/Vue/issues/3887)) ([e202d65](https://github.com/pierreb-devkit/Vue/commit/e202d6507a86adecd810ce0f98fe66b0f581284e)), closes [#3886](https://github.com/pierreb-devkit/Vue/issues/3886)
* **footer:** transparent background on link list ([#3875](https://github.com/pierreb-devkit/Vue/issues/3875)) ([83b83b0](https://github.com/pierreb-devkit/Vue/commit/83b83b0a3ecafe97d5c33a5f65658cf34f1b33f4)), closes [#3862](https://github.com/pierreb-devkit/Vue/issues/3862)
* **footer:** use transparent card color to match section background ([#3871](https://github.com/pierreb-devkit/Vue/issues/3871)) ([eaca4b5](https://github.com/pierreb-devkit/Vue/commit/eaca4b5b5aa50c53a7062ccd0fb20291859fc5bf))
* **home:** add title/subtitle spacing in HomeContentComponent ([#3840](https://github.com/pierreb-devkit/Vue/issues/3840)) ([e52a10a](https://github.com/pierreb-devkit/Vue/commit/e52a10ae1ab351fa62ad5ce5b3322a027c64569d)), closes [#3835](https://github.com/pierreb-devkit/Vue/issues/3835)
* **home:** equalize capabilities card heights across tabs ([#3946](https://github.com/pierreb-devkit/Vue/issues/3946)) ([3fa094b](https://github.com/pierreb-devkit/Vue/commit/3fa094bbe7529fa6aa113b2eab53d340d5e8c852)), closes [#3945](https://github.com/pierreb-devkit/Vue/issues/3945)
* **home:** isSvg handles URLs with query strings and fragments ([#3950](https://github.com/pierreb-devkit/Vue/issues/3950)) ([548facf](https://github.com/pierreb-devkit/Vue/commit/548facfde1a2fbb5f8864bbab1c4314e972f4ff1)), closes [#3949](https://github.com/pierreb-devkit/Vue/issues/3949)
* **home:** prevent last section and footer sharing same background ([#3842](https://github.com/pierreb-devkit/Vue/issues/3842)) ([2cda9c7](https://github.com/pierreb-devkit/Vue/commit/2cda9c74255162009026c41b1732c815396ac11f)), closes [#3838](https://github.com/pierreb-devkit/Vue/issues/3838)
* **home:** remove hardcoded Ghost API key, use env var ([#3915](https://github.com/pierreb-devkit/Vue/issues/3915)) ([aaba326](https://github.com/pierreb-devkit/Vue/commit/aaba3268aecba280800572cf5f19e945de2cee16)), closes [#3910](https://github.com/pierreb-devkit/Vue/issues/3910)
* **home:** render SVGs inline to access CSS custom properties ([#3860](https://github.com/pierreb-devkit/Vue/issues/3860)) ([f95ef06](https://github.com/pierreb-devkit/Vue/commit/f95ef060e0915d5fe7af425a2ae34951cdb9ce1d)), closes [#3849](https://github.com/pierreb-devkit/Vue/issues/3849)
* **home:** replace console.error/warn with structured logger ([#3916](https://github.com/pierreb-devkit/Vue/issues/3916)) ([631ddac](https://github.com/pierreb-devkit/Vue/commit/631ddacb83af2bc9c55b9d56bc22bd09f8c35e95)), closes [#3911](https://github.com/pierreb-devkit/Vue/issues/3911)
* **home:** support custom gradient in features section background ([#3866](https://github.com/pierreb-devkit/Vue/issues/3866)) ([d66c36e](https://github.com/pierreb-devkit/Vue/commit/d66c36ea2ea19050376117d0d0304fe502c9f22d))
* **home:** use homeImgComponent for about section SVGs ([#3930](https://github.com/pierreb-devkit/Vue/issues/3930)) ([b9246dd](https://github.com/pierreb-devkit/Vue/commit/b9246dd2c534cc222e9ed08c293068ffafc5cc5b)), closes [#3929](https://github.com/pierreb-devkit/Vue/issues/3929)
* **images:** omit port when api.port is empty or undefined ([#3964](https://github.com/pierreb-devkit/Vue/issues/3964)) ([70c2e4c](https://github.com/pierreb-devkit/Vue/commit/70c2e4cc75e182426a457a201c51350fead174d5)), closes [#3927](https://github.com/pierreb-devkit/Vue/issues/3927) [#3963](https://github.com/pierreb-devkit/Vue/issues/3963)
* **img:** await nextTick before setting SVG content from cache ([#3889](https://github.com/pierreb-devkit/Vue/issues/3889)) ([5e98d2c](https://github.com/pierreb-devkit/Vue/commit/5e98d2c5b28c0a50fbf60d54c2b189094273d251))
* **navigation:** clean mobile glass navigation ([#3942](https://github.com/pierreb-devkit/Vue/issues/3942)) ([ec6a283](https://github.com/pierreb-devkit/Vue/commit/ec6a2830860c9629dbdae0e593b3ee23683466ba))
* **stores:** normalize console.log → console.error in catch blocks ([#3912](https://github.com/pierreb-devkit/Vue/issues/3912)) ([09423de](https://github.com/pierreb-devkit/Vue/commit/09423ded584d0b566929e55ddaf9d5d21f02dda3)), closes [#3906](https://github.com/pierreb-devkit/Vue/issues/3906)
* **tests:** eliminate component mount leaks + harden vitest config ([#4045](https://github.com/pierreb-devkit/Vue/issues/4045)) ([79a8108](https://github.com/pierreb-devkit/Vue/commit/79a81088e3c8050b0180dfe09b112fb5025a392e))


### Features

* **admin:** add Activity tab with audit log viewer ([#3928](https://github.com/pierreb-devkit/Vue/issues/3928)) ([79cacff](https://github.com/pierreb-devkit/Vue/commit/79cacffbde3477d521eceea5926a89f665b65ccd)), closes [#3891](https://github.com/pierreb-devkit/Vue/issues/3891)
* **admin:** configurable tabs via admin config array ([#3847](https://github.com/pierreb-devkit/Vue/issues/3847)) ([3a99e67](https://github.com/pierreb-devkit/Vue/commit/3a99e6731817be0de7bae3902053386187a78f94)), closes [#3846](https://github.com/pierreb-devkit/Vue/issues/3846)
* **admin:** SaaS readiness card in admin dashboard ([#3814](https://github.com/pierreb-devkit/Vue/issues/3814)) ([f2f86e0](https://github.com/pierreb-devkit/Vue/commit/f2f86e034f9d6842e2299335e07393628315ce8c))
* **admin:** surface API errors in admin store actions ([#3861](https://github.com/pierreb-devkit/Vue/issues/3861)) ([38aa910](https://github.com/pierreb-devkit/Vue/commit/38aa9108b1a06f090a4e72eacb359e28f7a7ef59)), closes [#3850](https://github.com/pierreb-devkit/Vue/issues/3850)
* **billing:** meter UI primitives — progress + breakdown + ledger (PR-V2) ([#4038](https://github.com/pierreb-devkit/Vue/issues/4038)) ([089d200](https://github.com/pierreb-devkit/Vue/commit/089d20053f671ce7baf16b339e87e3ce61c19110))
* **billing:** meter UX surfaces (PR-V3) ([#4039](https://github.com/pierreb-devkit/Vue/issues/4039)) ([0d0d4f6](https://github.com/pierreb-devkit/Vue/commit/0d0d4f6324d3009c98230448c9697b3e5d441314))
* **billing:** mini-bar always-on (free/admin) + extras section in /billing + account links ([#4048](https://github.com/pierreb-devkit/Vue/issues/4048)) ([b459fad](https://github.com/pierreb-devkit/Vue/commit/b459fad94c6e00c3663d695a7abf455826ea83f2))
* **billing:** useMeter composable + extras store actions (PR-V1) ([#4037](https://github.com/pierreb-devkit/Vue/issues/4037)) ([1d05894](https://github.com/pierreb-devkit/Vue/commit/1d05894cd7bce3ec437b32dab7884121d54d9177))
* **config:** document and standardize {module}.{project}.config.js per-module project overrides ([93393e3](https://github.com/pierreb-devkit/Vue/commit/93393e3ccf1fa4d27cf36870e2ec2fceedd62dbc))
* **core/pageHeader:** breadcrumb slot + canonical height + overflow fix ([#4026](https://github.com/pierreb-devkit/Vue/issues/4026)) ([52e00cd](https://github.com/pierreb-devkit/Vue/commit/52e00cd155b6a0c79e110f529cd7fae837315bcb)), closes [#4013](https://github.com/pierreb-devkit/Vue/issues/4013)
* **core:** expose reusable OrgAvatar component ([#3926](https://github.com/pierreb-devkit/Vue/issues/3926)) ([1d71817](https://github.com/pierreb-devkit/Vue/commit/1d7181749dceb81d6c907b5adf80c19f8e5b7338)), closes [#3924](https://github.com/pierreb-devkit/Vue/issues/3924)
* **core:** support SVG/image sidenav logo + click-to-home ([#3988](https://github.com/pierreb-devkit/Vue/issues/3988)) ([958b1a5](https://github.com/pierreb-devkit/Vue/commit/958b1a539adcdb28edb9a94c59196c7396b0d6d6)), closes [#3986](https://github.com/pierreb-devkit/Vue/issues/3986)
* **docs:** add docs module with embedded Scalar API reference ([#3873](https://github.com/pierreb-devkit/Vue/issues/3873)) ([b5df8d1](https://github.com/pierreb-devkit/Vue/commit/b5df8d1b747d9ee275f26842f22dc2ea00707576)), closes [#3867](https://github.com/pierreb-devkit/Vue/issues/3867)
* **docs:** add markdown guide pages with navigation tabs ([#3874](https://github.com/pierreb-devkit/Vue/issues/3874)) ([a39256c](https://github.com/pierreb-devkit/Vue/commit/a39256c0d2268a61a0a703c45f383da729d65bd4)), closes [#3867](https://github.com/pierreb-devkit/Vue/issues/3867) [#3868](https://github.com/pierreb-devkit/Vue/issues/3868)
* **home:** add animated counter to statistics component ([#3845](https://github.com/pierreb-devkit/Vue/issues/3845)) ([df63150](https://github.com/pierreb-devkit/Vue/commit/df63150ca600805914989bb7b17f4cbd5f18f78f)), closes [#3831](https://github.com/pierreb-devkit/Vue/issues/3831)
* **home:** add configurable cols to services component ([#3856](https://github.com/pierreb-devkit/Vue/issues/3856)) ([ceeb9e0](https://github.com/pierreb-devkit/Vue/commit/ceeb9e0b7a5d3a42ec173f5e6b381a6126a8349b)), closes [#3853](https://github.com/pierreb-devkit/Vue/issues/3853)
* **home:** add grid layout option to features component ([#3859](https://github.com/pierreb-devkit/Vue/issues/3859)) ([e1b6540](https://github.com/pierreb-devkit/Vue/commit/e1b6540534122dd32d9d3f5de222141c8c063a3a)), closes [#3854](https://github.com/pierreb-devkit/Vue/issues/3854)
* **home:** add HomeCtaComponent for final CTA section ([#3843](https://github.com/pierreb-devkit/Vue/issues/3843)) ([38c5444](https://github.com/pierreb-devkit/Vue/commit/38c54446995be37023f7bd2da121945ab6c4c560)), closes [#3837](https://github.com/pierreb-devkit/Vue/issues/3837) [#3839](https://github.com/pierreb-devkit/Vue/issues/3839)
* **home:** add imgBackground option to about component ([#3857](https://github.com/pierreb-devkit/Vue/issues/3857)) ([4d939ee](https://github.com/pierreb-devkit/Vue/commit/4d939ee37764b1c29255c7e6c3a2f605b3d906ea)), closes [#3855](https://github.com/pierreb-devkit/Vue/issues/3855)
* **home:** add imgMode prop to features cards for SVG illustrations ([#3844](https://github.com/pierreb-devkit/Vue/issues/3844)) ([bfe6ab7](https://github.com/pierreb-devkit/Vue/commit/bfe6ab7d0d2b5c5477b8046b73ac8556973f6f87)), closes [#3839](https://github.com/pierreb-devkit/Vue/issues/3839)
* **home:** make timeline opposite-side labels optional ([#3841](https://github.com/pierreb-devkit/Vue/issues/3841)) ([564808c](https://github.com/pierreb-devkit/Vue/commit/564808cf3839b7ef2ead60de973033879df58141)), closes [#3836](https://github.com/pierreb-devkit/Vue/issues/3836)
* **home:** render icon on the right of title when alignment='right' ([#3952](https://github.com/pierreb-devkit/Vue/issues/3952)) ([94ff2ee](https://github.com/pierreb-devkit/Vue/commit/94ff2ee985e4e82bc26214016de647bea99bd0fa)), closes [#3951](https://github.com/pierreb-devkit/Vue/issues/3951)
* **home:** support custom section background in all home components ([#3872](https://github.com/pierreb-devkit/Vue/issues/3872)) ([5756f9c](https://github.com/pierreb-devkit/Vue/commit/5756f9ca2631911743f596586561ca7638ce286b))
* **home:** support right alignment in homeContentComponent ([#3947](https://github.com/pierreb-devkit/Vue/issues/3947)) ([26af7df](https://github.com/pierreb-devkit/Vue/commit/26af7df5b9a9dd0c0db095eda01fb61e13b2d8a1)), closes [#3944](https://github.com/pierreb-devkit/Vue/issues/3944)
* **modules:** per-module activation config flag ([#3864](https://github.com/pierreb-devkit/Vue/issues/3864)) ([d49dae0](https://github.com/pierreb-devkit/Vue/commit/d49dae0872de25ff04bf05f7ca19e0d1be8962c0)), closes [#3863](https://github.com/pierreb-devkit/Vue/issues/3863)
* **navigation:** support explicit sidenav ordering via meta.order ([#3965](https://github.com/pierreb-devkit/Vue/issues/3965)) ([37eaa67](https://github.com/pierreb-devkit/Vue/commit/37eaa674bb66760f7639d7479637a092a660a0ef)), closes [#3962](https://github.com/pierreb-devkit/Vue/issues/3962)
* **navigation:** support external links in sidenav ([#3954](https://github.com/pierreb-devkit/Vue/issues/3954)) ([#3956](https://github.com/pierreb-devkit/Vue/issues/3956)) ([8708fa0](https://github.com/pierreb-devkit/Vue/commit/8708fa01630da6eb314ee4b4429e3c47004427e1))
* **observability:** fan-out errors Sentry + PostHog + opt-in flags ([#4012](https://github.com/pierreb-devkit/Vue/issues/4012)) ([0efe3ab](https://github.com/pierreb-devkit/Vue/commit/0efe3ab4435b539a2119335a227d3045112b0631)), closes [#4011](https://github.com/pierreb-devkit/Vue/issues/4011) [#4011](https://github.com/pierreb-devkit/Vue/issues/4011)


### BREAKING CHANGES

* downstream projects using config.admin.tabs with
/admin/* sibling routes must migrate per MIGRATIONS.md — relative
paths in the router file, registration via injectAdminChildren in
app.router.js, and removal of PageHeader from tab views.

# [1.5.0](https://github.com/pierreb-devkit/Vue/compare/v1.4.0...v1.5.0) (2026-04-01)


### Bug Fixes

* **analytics:** PostHog api_host bug + identify/group on login ([#3772](https://github.com/pierreb-devkit/Vue/issues/3772)) ([534fdf3](https://github.com/pierreb-devkit/Vue/commit/534fdf38562963be7ff85414619487a00708b99a)), closes [#3753](https://github.com/pierreb-devkit/Vue/issues/3753) [#3766](https://github.com/pierreb-devkit/Vue/issues/3766) [#3769](https://github.com/pierreb-devkit/Vue/issues/3769) [#3771](https://github.com/pierreb-devkit/Vue/issues/3771)
* **auth,admin:** move mailer warning to admin page, fix verify-email routing, align invite button ([0d195c4](https://github.com/pierreb-devkit/Vue/commit/0d195c415ac3fd5627d0d9b6ef34277057b9f208))
* **auth:** add missing $route.query mock in verifyEmail tests ([b2732f6](https://github.com/pierreb-devkit/Vue/commit/b2732f68e0128390b746b5cfb795a8e436ddb671))
* **auth:** address CodeRabbit review feedback ([1d14b06](https://github.com/pierreb-devkit/Vue/commit/1d14b06032de2653ca0d35ffb0317a652118839e))
* **auth:** address review feedback from pass 1 ([bd27d2f](https://github.com/pierreb-devkit/Vue/commit/bd27d2f8f2efdbbb72f1606bd1bdcfa975b7e778))
* **auth:** address review feedback from pass 1 ([a87fdb1](https://github.com/pierreb-devkit/Vue/commit/a87fdb12bca1342d0c2f5ddcfc15d315b3226cb0))
* **auth:** address review feedback from pass 2 — prevent form flash on load ([a6afeca](https://github.com/pierreb-devkit/Vue/commit/a6afeca6fdf6a5c5d01aa19f65e2c663cea9c056))
* **auth:** fix runtime deprecation warnings and add auth view unit tests ([1901dad](https://github.com/pierreb-devkit/Vue/commit/1901dad4574ffd0ca7b0f22bce5e5c0cf2b7fdd3)), closes [#3592](https://github.com/pierreb-devkit/Vue/issues/3592)
* **auth:** persist snackbar dismissal on implicit close ([5e464c3](https://github.com/pierreb-devkit/Vue/commit/5e464c339a007ee33cb74701a6a4f66f77c88bd4))
* **auth:** resolve lint errors and update test mocks for fetchServerConfig ([a642001](https://github.com/pierreb-devkit/Vue/commit/a6420019d7b70b8a27a16bcd5031aa647834e67f))
* **billing:** add store unit tests and fix view import paths ([e370272](https://github.com/pierreb-devkit/Vue/commit/e370272f413342c3b94781ed51cb17b2ad219689))
* **billing:** address CodeRabbit review — guards, tests, JSDoc, price fallback ([f0f6657](https://github.com/pierreb-devkit/Vue/commit/f0f6657a6024e3c3cf68588f7c8e6d2bf138f52f))
* **billing:** address CodeRabbit review feedback ([b195d2d](https://github.com/pierreb-devkit/Vue/commit/b195d2d071287b16c613c4e09eb8edb38b30be38))
* **billing:** address CodeRabbit review feedback ([8435d1c](https://github.com/pierreb-devkit/Vue/commit/8435d1ca49947cd8c168476f3110120e209331ca))
* **billing:** address CodeRabbit review feedback ([4187771](https://github.com/pierreb-devkit/Vue/commit/418777168a404896ee86d027957d6720c5fcfe9f))
* **billing:** address review — tier comparison, graceful failure, tests, naming ([7b00b91](https://github.com/pierreb-devkit/Vue/commit/7b00b914ab96e9fb62da0d02948123650bfb86f4))
* **billing:** address review feedback — pricing card, fetch guard, router tests ([34cbda9](https://github.com/pierreb-devkit/Vue/commit/34cbda915a536082c5806332ae36f756a5aad9f7))
* **billing:** address UI review findings ([b281a8a](https://github.com/pierreb-devkit/Vue/commit/b281a8a31437cbd8353c073163cd9d8a0e61c623))
* **billing:** address UI review findings ([ead3eb0](https://github.com/pierreb-devkit/Vue/commit/ead3eb0c67fe90065bfe2a9ad2b45f0e4ef6a254))
* **billing:** address UI review findings ([b2d3897](https://github.com/pierreb-devkit/Vue/commit/b2d389752c046eaeb5d04259fa511f22e21193b4))
* **billing:** address UI review findings ([a756cd9](https://github.com/pierreb-devkit/Vue/commit/a756cd9a55f770a07fa89299bd4a37f180a29416))
* **billing:** align CASL guard subject with backend policy ([7e8287b](https://github.com/pierreb-devkit/Vue/commit/7e8287b315bc8803e3ee7ab882fae87068a02bff))
* **billing:** align CASL guard subject with backend policy ([8e9b768](https://github.com/pierreb-devkit/Vue/commit/8e9b768eb31a0f2ee5b9badf85350a84dc639e20))
* **billing:** correct plan field name, add enterprise badge, store cleanup ([#3733](https://github.com/pierreb-devkit/Vue/issues/3733)) ([9b6e30d](https://github.com/pierreb-devkit/Vue/commit/9b6e30d250200fdd90150acc76e49b2b649aca46)), closes [#3729](https://github.com/pierreb-devkit/Vue/issues/3729) [#3730](https://github.com/pierreb-devkit/Vue/issues/3730) [#3731](https://github.com/pierreb-devkit/Vue/issues/3731) [#3732](https://github.com/pierreb-devkit/Vue/issues/3732) [#3729](https://github.com/pierreb-devkit/Vue/issues/3729) [#3730](https://github.com/pierreb-devkit/Vue/issues/3730) [#3731](https://github.com/pierreb-devkit/Vue/issues/3731) [#3732](https://github.com/pierreb-devkit/Vue/issues/3732)
* **billing:** correct test URL assertions to match store checkout URLs ([cd64628](https://github.com/pierreb-devkit/Vue/commit/cd64628931dbe244aae3f53a0d52b44cb614da07))
* **billing:** correct view import paths to match lowercase filenames ([e2646dd](https://github.com/pierreb-devkit/Vue/commit/e2646ddfb30fe5fc2a086049b9953470448e01b4))
* **billing:** default free plan display + E2E security tests ([#3751](https://github.com/pierreb-devkit/Vue/issues/3751)) ([025534a](https://github.com/pierreb-devkit/Vue/commit/025534a96eea57d0010416c008859c3aa86a8b6c))
* **billing:** fix branch coverage and E2E auth guard test ([2864cf7](https://github.com/pierreb-devkit/Vue/commit/2864cf707649a4cbde273c32af5f6d18766cbd81))
* **billing:** fix branch coverage and harden E2E auth test ([7b91edb](https://github.com/pierreb-devkit/Vue/commit/7b91edb628164d920cf2f5e2a5ad88bf496cc90e))
* **billing:** fix error-handling tests and restore CASL guard on /billing route ([bcb15a6](https://github.com/pierreb-devkit/Vue/commit/bcb15a6e672748695fcc5444d3cfebd0eef94e03))
* **billing:** fix plan merge — match by planId/name and build price objects ([1c1c765](https://github.com/pierreb-devkit/Vue/commit/1c1c76588a744f0a6115b38b086e1479dc7dc6ad))
* **billing:** gate fetchSubscription behind org check and add missing [@returns](https://github.com/returns) JSDoc ([9dd15a7](https://github.com/pierreb-devkit/Vue/commit/9dd15a79e6b3975ec07367417799f66bc9fdf091))
* **billing:** harden URL validation, test assertions, and error handling ([44d9cc2](https://github.com/pierreb-devkit/Vue/commit/44d9cc23728fa7e2411d923eec4b1a75f371fe5b))
* **billing:** include canceled query param in checkout cancel URL ([9e28636](https://github.com/pierreb-devkit/Vue/commit/9e28636ec3652fbc4fe23cce93695db9e407cfc9))
* **billing:** propagate errors, add CASL route metadata, rename views ([39343ba](https://github.com/pierreb-devkit/Vue/commit/39343ba0bd049cda846003e2bfefd9093ab6f28b))
* **billing:** remove duplicate import in E2E test ([02576f5](https://github.com/pierreb-devkit/Vue/commit/02576f5452911ad9814abe182da358a9a9f889bc))
* **billing:** rename views, fix test assertions, address review feedback ([cb72130](https://github.com/pierreb-devkit/Vue/commit/cb72130b1306a253fa9065f9f615913ea5fe007c))
* **billing:** separate checkout error from fetch error in pricing view ([78db8b1](https://github.com/pierreb-devkit/Vue/commit/78db8b12223b03a7fdeaad72084739329b243b98))
* **billing:** update store cancel URL to include canceled query param ([ca5f1a3](https://github.com/pierreb-devkit/Vue/commit/ca5f1a30fa97a4942bbeb718f92eea123fd92098))
* **billing:** validate portal URL and catch fetchSubscription rejection ([7534b6c](https://github.com/pierreb-devkit/Vue/commit/7534b6c4b76c5f668bfe4e68635c08563b9637fe))
* **ci:** ensure coverage thresholds pass with all modules ([8e0c970](https://github.com/pierreb-devkit/Vue/commit/8e0c970fd6586bd9ed8704b92e8367a1428c0e21)), closes [#3710](https://github.com/pierreb-devkit/Vue/issues/3710)
* **ci:** remove ARC-specific conditionals from CI.yml ([#3806](https://github.com/pierreb-devkit/Vue/issues/3806)) ([48747f3](https://github.com/pierreb-devkit/Vue/commit/48747f3df4f3c6c68bc19616417cb6d2894f522c)), closes [#3805](https://github.com/pierreb-devkit/Vue/issues/3805)
* **config:** add missing api section to config.test.js ([#3679](https://github.com/pierreb-devkit/Vue/issues/3679)) ([fff9ffc](https://github.com/pierreb-devkit/Vue/commit/fff9ffcaa25a5ccab1ed14d762939ac8ed54785d)), closes [#3676](https://github.com/pierreb-devkit/Vue/issues/3676)
* **config:** address review — use lodash-es, drop glob dep, add env warning ([1ec84fa](https://github.com/pierreb-devkit/Vue/commit/1ec84fa73012bc46b0cc56cf61805b8de7c56154))
* **config:** address review feedback from pass 1 ([3336f09](https://github.com/pierreb-devkit/Vue/commit/3336f093b6c2ac1826ab472359198a0c11402fbd))
* **config:** align app_title default between Dockerfile and hooks/build ([b08dbf3](https://github.com/pierreb-devkit/Vue/commit/b08dbf3fc65dc3c6f31c90d7b592aa656a2aa5a4))
* **config:** backward-compat fallback for sucessColor and improve warning ([1965557](https://github.com/pierreb-devkit/Vue/commit/1965557e21fd04a6d79fd89a817a3a32dfb484ec))
* **config:** fail fast when config is missing in production builds ([#3671](https://github.com/pierreb-devkit/Vue/issues/3671)) ([c660ba4](https://github.com/pierreb-devkit/Vue/commit/c660ba4ae5a95088961908c8eeb7a39f3dad4776)), closes [#3669](https://github.com/pierreb-devkit/Vue/issues/3669)
* **config:** generateConfig ignores module env-specific configs ([#3827](https://github.com/pierreb-devkit/Vue/issues/3827)) ([1ffd80e](https://github.com/pierreb-devkit/Vue/commit/1ffd80eb346a05e08e4822ab818869f62d98a1c0)), closes [#3826](https://github.com/pierreb-devkit/Vue/issues/3826)
* **config:** remove [@desc](https://github.com/desc) tag from deepMerge JSDoc ([7c4b613](https://github.com/pierreb-devkit/Vue/commit/7c4b613d938bd26d5928568df2b476cc979cb694))
* **config:** remove duplicate vuetify.theme block from app config merge ([5a583a7](https://github.com/pierreb-devkit/Vue/commit/5a583a7c5dd57d97af2ea5a65de6ee66dd71f164))
* **config:** remove unused imports and fix typo in generateConfig ([7b0c006](https://github.com/pierreb-devkit/Vue/commit/7b0c0062810fe7fbb63f1ef22d35d422922a0007))
* **config:** replace _.merge with deepMerge to fix array handling ([4e91025](https://github.com/pierreb-devkit/Vue/commit/4e9102592e525a0b99ef72ad477ef16a1220e060)), closes [#3628](https://github.com/pierreb-devkit/Vue/issues/3628)
* **config:** skip undefined values and guard against prototype pollution in deepMerge ([ffc574e](https://github.com/pierreb-devkit/Vue/commit/ffc574e98b3079be1d217ec3f480afb3a0846d5f))
* **config:** use pathToFileURL for cross-platform dynamic imports ([acad44e](https://github.com/pierreb-devkit/Vue/commit/acad44e0830a7ccabd56394efde59331c14b408b))
* **core:** address review feedback from pass 1 ([0f6e3af](https://github.com/pierreb-devkit/Vue/commit/0f6e3afb9925dec724e471cc3f443667cd30c004))
* **core:** make datatable generic via fetchAction prop ([e3a4926](https://github.com/pierreb-devkit/Vue/commit/e3a4926ab8e92cde0a1c1d77fefb73b797a847eb)), closes [#3596](https://github.com/pierreb-devkit/Vue/issues/3596)
* **coverage:** exclude bootstrapper files with 0% coverage from collection ([4dfde5a](https://github.com/pierreb-devkit/Vue/commit/4dfde5a360579a415c1823149869699c342bf7e8))
* **datatable:** increase per page select width to 100px ([#3779](https://github.com/pierreb-devkit/Vue/issues/3779)) ([ff65d6f](https://github.com/pierreb-devkit/Vue/commit/ff65d6fe58bd6351d0315e903ad415568be2f496)), closes [#3778](https://github.com/pierreb-devkit/Vue/issues/3778)
* **docker:** add DEVKIT_NODE_api_port to docker-compose.test.yml ([#3815](https://github.com/pierreb-devkit/Vue/issues/3815)) ([0f06402](https://github.com/pierreb-devkit/Vue/commit/0f06402066037fd9c6dc71ba25dd6e66b025c0f4)), closes [#3809](https://github.com/pierreb-devkit/Vue/issues/3809)
* **docker:** make docker-compose.test.yml work for downstream projects ([#3790](https://github.com/pierreb-devkit/Vue/issues/3790)) ([838aec1](https://github.com/pierreb-devkit/Vue/commit/838aec19d57c188bbd5063e2276efbcd7e97ad71)), closes [#3789](https://github.com/pierreb-devkit/Vue/issues/3789)
* **docs:** add src/ prefix and use <env> placeholder in merge order table ([5af5d5b](https://github.com/pierreb-devkit/Vue/commit/5af5d5bba6c5f315c41e91dfb0a22355e176dc8b))
* **docs:** mark global env override config files as optional ([7459d0f](https://github.com/pierreb-devkit/Vue/commit/7459d0fdbe1afe0bdb5b9a9a931b8faef27b369e))
* **e2e:** read ports from project config instead of hardcoding ([#3777](https://github.com/pierreb-devkit/Vue/issues/3777)) ([ec56d20](https://github.com/pierreb-devkit/Vue/commit/ec56d204ac8e17a5dee606e3bf56c2eeca622689)), closes [#3775](https://github.com/pierreb-devkit/Vue/issues/3775)
* **header:** address review feedback from pass 1 ([b05d210](https://github.com/pierreb-devkit/Vue/commit/b05d210256cb060c08d198dbb04093f3a5a70acc))
* **home,config:** address review feedback from pass 1 ([709ccbe](https://github.com/pierreb-devkit/Vue/commit/709ccbee4c1b65cd5c9e6900592084cb5280301c))
* **home:** add JSDoc for tabs colorMode validator and tabStyle method ([a7fb5e3](https://github.com/pierreb-devkit/Vue/commit/a7fb5e3d85b1a216926e5c4dd3158c85ddf16aa5))
* **home:** add JSDoc to created() hook in home.team.view ([7548c15](https://github.com/pierreb-devkit/Vue/commit/7548c15a61d40a7aa5dbf6f0771e16a23623479a))
* **home:** address CodeRabbit review feedback ([9990286](https://github.com/pierreb-devkit/Vue/commit/999028602ee908ffe147b26458fde8d8a171fcd6))
* **home:** hero vertical centering, overlap prop, and Vuetify 4 typography migration ([4c26b25](https://github.com/pierreb-devkit/Vue/commit/4c26b25822a69a9adac84b0015d6701875cbe2d9)), closes [#3587](https://github.com/pierreb-devkit/Vue/issues/3587)
* **home:** pass colorMode to tabs component so forced text color applies to tab items ([50256d8](https://github.com/pierreb-devkit/Vue/commit/50256d8a8bac06ab9c2f0e978827194c3c0b858c))
* **lodash:** use lodash-es imports for proper tree-shaking ([50570cf](https://github.com/pierreb-devkit/Vue/commit/50570cf03dd140f1cb56abfbe07788fc4fe17ac8))
* **nav:** fix organizations ghost item icon in sidenav ([bca4237](https://github.com/pierreb-devkit/Vue/commit/bca42377901963ac07f3a95815fc21d1a2446947)), closes [#3706](https://github.com/pierreb-devkit/Vue/issues/3706)
* **pull-request skill:** add consecutive_zero guard and re-check pending review checks ([18c70f8](https://github.com/pierreb-devkit/Vue/commit/18c70f854af891005568d1390789d8545c5eca42))
* **pull-request skill:** address review feedback — clarity and consistency ([2dd1ce2](https://github.com/pierreb-devkit/Vue/commit/2dd1ce22872abc6529560e02dcb24874bb8a36c0))
* **pull-request skill:** reply and resolve all threads including non-actionable ([ff776c8](https://github.com/pierreb-devkit/Vue/commit/ff776c8250a71213097d7f5760efbed7cb27a2f0))
* **security:** harden auth views against XSS and weak validation ([#3735](https://github.com/pierreb-devkit/Vue/issues/3735)) ([c3b844d](https://github.com/pierreb-devkit/Vue/commit/c3b844db8f9a777913d36c80f37c3803fe7c16df))
* **seo-inject:** add JSON-LD structured data injection ([#3670](https://github.com/pierreb-devkit/Vue/issues/3670)) ([5b36e5c](https://github.com/pierreb-devkit/Vue/commit/5b36e5cf6dc325a80fb5deb29b4c0df2d33060f4)), closes [#3664](https://github.com/pierreb-devkit/Vue/issues/3664)
* **seo:** improve heading hierarchy and alt text for accessibility ([#3661](https://github.com/pierreb-devkit/Vue/issues/3661)) ([918f9bd](https://github.com/pierreb-devkit/Vue/commit/918f9bd7547f8741290c461d034bb53e2914dbd9))
* **seo:** puppeteer prerender Docker support + minor plugin fixes ([#3673](https://github.com/pierreb-devkit/Vue/issues/3673)) ([8ac241b](https://github.com/pierreb-devkit/Vue/commit/8ac241b230bbb4a7f11723e422ac4978b3561c66))
* **seo:** skip runtime JSON-LD when seo-inject handles schema ([#3677](https://github.com/pierreb-devkit/Vue/issues/3677)) ([#3680](https://github.com/pierreb-devkit/Vue/issues/3680)) ([b0d90ac](https://github.com/pierreb-devkit/Vue/commit/b0d90aca8e687a4ff83af47c67c7eb4c976f6254))
* **skill:** add merge conflict check in pull-request convergence loop ([ef136ed](https://github.com/pierreb-devkit/Vue/commit/ef136ed26625e0916791e26df21a6f89340dc2b2)), closes [#3707](https://github.com/pierreb-devkit/Vue/issues/3707)
* **skill:** address review feedback from pass 1 ([4020b82](https://github.com/pierreb-devkit/Vue/commit/4020b82721d6bdf87c34161c69cac7f9b95aff38))
* **skill:** handle CHANGES_REQUESTED, UNKNOWN mergeable, and standardize $PR usage ([13cb3cf](https://github.com/pierreb-devkit/Vue/commit/13cb3cff58235290b5fcb48e2fea1e76fb437776))
* **skill:** pull-request skill should ignore stack-level CodeRabbit comments for downstream projects ([97d2cb2](https://github.com/pierreb-devkit/Vue/commit/97d2cb2a898fc5bddfb5eb628d97b1b0c437a758)), closes [#3604](https://github.com/pierreb-devkit/Vue/issues/3604)
* **skills:** clarify feature Phase 0 completeness check ([#3773](https://github.com/pierreb-devkit/Vue/issues/3773)) ([8ac6b1b](https://github.com/pierreb-devkit/Vue/commit/8ac6b1b99c44645091851940d60b5eb92a77aab9))
* **skills:** match coderabbitai[bot] login in monitoring jq filter ([aae850f](https://github.com/pierreb-devkit/Vue/commit/aae850fe8c9ae2ca404d8fd851a62b96ba3024bb))
* **update-stack:** add concrete gh issue create command and resolution guidance ([6092368](https://github.com/pierreb-devkit/Vue/commit/609236877144871770b6ecb1da9b1678f908c9b5))
* **update-stack:** add downstream-only new files rule to conflict table ([4a15e39](https://github.com/pierreb-devkit/Vue/commit/4a15e3902140a2e7a386ff07f49dcdc5b980f1eb))
* **update-stack:** address review feedback from pass 1 ([f7ed820](https://github.com/pierreb-devkit/Vue/commit/f7ed8204467204c6885e32dd0ea8c1d22dfaf45d))
* **update-stack:** address review feedback from pass 2 ([2bef8a3](https://github.com/pierreb-devkit/Vue/commit/2bef8a38c3720efaaf86f3f05e1060991f8953d6))
* **update-stack:** clarify failure origin criteria in step 3bis ([a71515e](https://github.com/pierreb-devkit/Vue/commit/a71515e3aaeab4fdfa9351c6d2abc81a80ff5f0e))


### Features

* add /frontend design skill + migrate Vuetify 3 patterns to V4 ([#3644](https://github.com/pierreb-devkit/Vue/issues/3644)) ([2f2a8ff](https://github.com/pierreb-devkit/Vue/commit/2f2a8ff28f9b9640432d2d1c5e8c58e197926b8d))
* **analytics:** add useFeatureFlag and usePostHog composables ([#3774](https://github.com/pierreb-devkit/Vue/issues/3774)) ([2506a4f](https://github.com/pierreb-devkit/Vue/commit/2506a4fc49502764f0bdbc3baa56deb872cecdf8)), closes [#3771](https://github.com/pierreb-devkit/Vue/issues/3771)
* **auth:** add email verification gate UI for org setup ([999aa60](https://github.com/pierreb-devkit/Vue/commit/999aa60ca1ccf9d6e372177eb1fc4b6368501e86))
* **auth:** add password visibility toggle ([#3752](https://github.com/pierreb-devkit/Vue/issues/3752)) ([ea3b0a0](https://github.com/pierreb-devkit/Vue/commit/ea3b0a065843be8c9b85812e8da2151c8f63ebdc)), closes [#336](https://github.com/pierreb-devkit/Vue/issues/336)
* **auth:** display server-side auth status on signin/signup pages ([0f4276d](https://github.com/pierreb-devkit/Vue/commit/0f4276d6b24eacb431f85e9280dcc1753c5f6e6c))
* **billing:** add billing page with plan badge and subscription management ([e9a1fc5](https://github.com/pierreb-devkit/Vue/commit/e9a1fc522d4c87111b6b188e8acd3d784e7ed69f)), closes [#3715](https://github.com/pierreb-devkit/Vue/issues/3715)
* **billing:** add BillingUsageBar component and enhance UpgradePrompt ([#3744](https://github.com/pierreb-devkit/Vue/issues/3744)) ([0e9ca7f](https://github.com/pierreb-devkit/Vue/commit/0e9ca7f3f6d93c2ea4392a658cc82015da991b9d))
* **billing:** add checkout flow with auth/org guards and Stripe redirect ([ce17d67](https://github.com/pierreb-devkit/Vue/commit/ce17d673e9fdfe8dcd6061fba0c2b3847b443f0d)), closes [#3714](https://github.com/pierreb-devkit/Vue/issues/3714)
* **billing:** add checkout flow with auth/org guards and Stripe redirect ([f762d91](https://github.com/pierreb-devkit/Vue/commit/f762d91743fd9eecf24eac69136fbcd9229b0b00)), closes [#3714](https://github.com/pierreb-devkit/Vue/issues/3714)
* **billing:** add feature gates — composable, upgrade prompt, router guard ([207c022](https://github.com/pierreb-devkit/Vue/commit/207c022747b2288b6494bc62bb615111a9f3dc64)), closes [#3716](https://github.com/pierreb-devkit/Vue/issues/3716)
* **billing:** add homepage pricing section ([a8ced6d](https://github.com/pierreb-devkit/Vue/commit/a8ced6d8914498e5573df19e69325eabf5ce999c)), closes [#3717](https://github.com/pierreb-devkit/Vue/issues/3717)
* **billing:** add pricing page with plan cards and billing toggle ([abb1d4a](https://github.com/pierreb-devkit/Vue/commit/abb1d4a2de43d9dbfb8e389b36637110d33f1e0e)), closes [#3713](https://github.com/pierreb-devkit/Vue/issues/3713)
* **billing:** add pricing page with plan cards and billing toggle ([0881a9f](https://github.com/pierreb-devkit/Vue/commit/0881a9f80535b1b9059293ab022324608fe48ffc)), closes [#3713](https://github.com/pierreb-devkit/Vue/issues/3713)
* **billing:** add useQuota composable for plan-based feature gating ([#3743](https://github.com/pierreb-devkit/Vue/issues/3743)) ([85e2984](https://github.com/pierreb-devkit/Vue/commit/85e29843e2e5a80672b28ce384d320bc11f4e139))
* **billing:** move pricing to dedicated page, update topnav ([eaab6f3](https://github.com/pierreb-devkit/Vue/commit/eaab6f31af71f1dfbbcb278f421378f95ad48cbf))
* **billing:** scaffold billing module with store, router, and views ([7b08b12](https://github.com/pierreb-devkit/Vue/commit/7b08b12d33ee79327b1d04731f729ef16a9f4918)), closes [#3712](https://github.com/pierreb-devkit/Vue/issues/3712)
* **ci:** skip setup-node and playwright install on self-hosted runner ([#3803](https://github.com/pierreb-devkit/Vue/issues/3803)) ([104d4f8](https://github.com/pierreb-devkit/Vue/commit/104d4f8d25eb638faaceca069d0ce673a87b9555)), closes [#3802](https://github.com/pierreb-devkit/Vue/issues/3802)
* **ci:** support configurable runner via RUNNER variable ([#3794](https://github.com/pierreb-devkit/Vue/issues/3794)) ([1151d02](https://github.com/pierreb-devkit/Vue/commit/1151d0273cae0632aceffc5a8ca016684ba9c536)), closes [#3792](https://github.com/pierreb-devkit/Vue/issues/3792)
* **ci:** use APP_ENV variable for generateConfig in CI ([#3801](https://github.com/pierreb-devkit/Vue/issues/3801)) ([e384c7c](https://github.com/pierreb-devkit/Vue/commit/e384c7c56b2b3716e0600f1ee748ccade609992f)), closes [#3795](https://github.com/pierreb-devkit/Vue/issues/3795)
* **config:** migrate WAOS_VUE_* env prefix to DEVKIT_VUE_* ([7ad1a7f](https://github.com/pierreb-devkit/Vue/commit/7ad1a7fcd2187fb65b29529b3541be396b58725a)), closes [#3614](https://github.com/pierreb-devkit/Vue/issues/3614)
* **header:** add float scroll behavior and document all config options ([d1d4891](https://github.com/pierreb-devkit/Vue/commit/d1d489117322b683bb39a5d7ee40af929f27d86b))
* **home:** add dedicated 404 Not Found page ([#3655](https://github.com/pierreb-devkit/Vue/issues/3655)) ([ac73739](https://github.com/pierreb-devkit/Vue/commit/ac737391f9775d2e5c14dc9a177067dc354e8a29))
* **home:** add FAQ accordion component with JSON-LD schema ([#3821](https://github.com/pierreb-devkit/Vue/issues/3821)) ([444e62c](https://github.com/pierreb-devkit/Vue/commit/444e62ce5f2b0a02aa3b88d33b0dc5d34d03e1e2)), closes [#3819](https://github.com/pierreb-devkit/Vue/issues/3819)
* **nav:** liquid glass sidenav with Apple-style inset mode ([#3737](https://github.com/pierreb-devkit/Vue/issues/3737)) ([8203f2c](https://github.com/pierreb-devkit/Vue/commit/8203f2ca4d15dc0b5b6df31cfb3bb8828fbffe17))
* **pageHeader:** add tabs slot as alternative to icon + title ([#3781](https://github.com/pierreb-devkit/Vue/issues/3781)) ([763d814](https://github.com/pierreb-devkit/Vue/commit/763d814a3b453b7b20ea27c46871adbe9858db37)), closes [#3780](https://github.com/pierreb-devkit/Vue/issues/3780)
* phase 2 organizations ([#3702](https://github.com/pierreb-devkit/Vue/issues/3702)) ([71c6a5c](https://github.com/pierreb-devkit/Vue/commit/71c6a5ce88f1ec40629a12b065b22345efd9a650)), closes [#3674](https://github.com/pierreb-devkit/Vue/issues/3674) [#3675](https://github.com/pierreb-devkit/Vue/issues/3675) [#3684](https://github.com/pierreb-devkit/Vue/issues/3684) [#3686](https://github.com/pierreb-devkit/Vue/issues/3686) [#3681](https://github.com/pierreb-devkit/Vue/issues/3681) [#3682](https://github.com/pierreb-devkit/Vue/issues/3682) [#3683](https://github.com/pierreb-devkit/Vue/issues/3683) [#3684](https://github.com/pierreb-devkit/Vue/issues/3684) [#3685](https://github.com/pierreb-devkit/Vue/issues/3685) [#3686](https://github.com/pierreb-devkit/Vue/issues/3686) [#3675](https://github.com/pierreb-devkit/Vue/issues/3675) [#3674](https://github.com/pierreb-devkit/Vue/issues/3674)
* rename /frontend to /ui, add workflow rules ([#3704](https://github.com/pierreb-devkit/Vue/issues/3704)) ([3d8259e](https://github.com/pierreb-devkit/Vue/commit/3d8259e0885bfb7464c18c4f11cfce6d6de535e5))
* **sentry:** add Sentry error tracking and ErrorBoundary component ([#3788](https://github.com/pierreb-devkit/Vue/issues/3788)) ([b5463d7](https://github.com/pierreb-devkit/Vue/commit/b5463d70271a176d91b37ad2657ba11c912da372)), closes [#3787](https://github.com/pierreb-devkit/Vue/issues/3787)
* **seo-inject:** add noscript fallback, preconnect hints, and theme-color ([#3663](https://github.com/pierreb-devkit/Vue/issues/3663)) ([261a3a8](https://github.com/pierreb-devkit/Vue/commit/261a3a87d5ee1e88f7124464410d4044b9cff449))
* **seo:** add pre-rendering of home page at build time ([#3660](https://github.com/pierreb-devkit/Vue/issues/3660)) ([39d9414](https://github.com/pierreb-devkit/Vue/commit/39d9414130aca145a46b7bb2cdad5cea94494fd4))
* **seo:** add seo-static Vite plugin for robots.txt, sitemap.xml, manifest.json ([#3658](https://github.com/pierreb-devkit/Vue/issues/3658)) ([0a50388](https://github.com/pierreb-devkit/Vue/commit/0a503880c2c194688488370d22039e8bed4d9463))
* **update-stack:** report upstream issues when verify fails on stack code ([71dbecc](https://github.com/pierreb-devkit/Vue/commit/71dbecc8bd766ad931343f79ee9b2ee30db3952f))
* **verify:** add coverage enforcement to verify skill ([#3776](https://github.com/pierreb-devkit/Vue/issues/3776)) ([63301f9](https://github.com/pierreb-devkit/Vue/commit/63301f95485b126d45866e454c546d52a5eff1df))


### Performance Improvements

* **ci:** optimize GitHub Actions ([#3793](https://github.com/pierreb-devkit/Vue/issues/3793)) ([e31287e](https://github.com/pierreb-devkit/Vue/commit/e31287ea8022586274ab0d19d0beec39dab0fda6)), closes [#3791](https://github.com/pierreb-devkit/Vue/issues/3791)

# [1.4.0](https://github.com/pierreb-devkit/Vue/compare/v1.3.1...v1.4.0) (2026-03-01)


### Bug Fixes

* apply Copilot feedback from rebrand PR ([6450969](https://github.com/pierreb-devkit/Vue/commit/6450969fa3de7383ceb58cdfd49fdc9980a2a63f))
* **claude:** add CHECKS_FOUND guard to monitoring.md retry loop ([437fdee](https://github.com/pierreb-devkit/Vue/commit/437fdeef8d2752184fada1f6346212e341b2ed28))
* **claude:** add YAML frontmatter to all skills for proper triggering ([#3512](https://github.com/pierreb-devkit/Vue/issues/3512)) ([05432c0](https://github.com/pierreb-devkit/Vue/commit/05432c0b654902601982fac55ed2a2412397af9c))
* **claude:** address pass-2 review feedback - watch guard, $PR placeholder, jq line field ([348c7a3](https://github.com/pierreb-devkit/Vue/commit/348c7a3f20687a611a47f6810e3fcd4b9184bcff))
* **claude:** address review feedback - stale refs, retry loop, jq pagination, variables ([56fab55](https://github.com/pierreb-devkit/Vue/commit/56fab5535d5049ba35e4e9bfff41d506ca7883c3))
* **datatable:** register lodash as 'lodash' on globalProperties, not '_' ([24b68d2](https://github.com/pierreb-devkit/Vue/commit/24b68d2d860b93181317413db60cd4766ed83588))
* **errors:** align ERRORS.md JSDoc rule with guardrail nuance (non-void + async) ([568f2b3](https://github.com/pierreb-devkit/Vue/commit/568f2b3cb8430bb029297ad44df0d01fde3a28ec))
* **guardrails:** add backticks to [@param](https://github.com/param) and [@return](https://github.com/return) in ERRORS.md for consistent Markdown rendering ([f92224a](https://github.com/pierreb-devkit/Vue/commit/f92224a786a9c70be8fd25a17131bcdbb56ae42c))
* **guardrails:** apply Copilot feedback — use [@return](https://github.com/return), clarify async rule, sync copilot-instructions ([26cc510](https://github.com/pierreb-devkit/Vue/commit/26cc510bebf458d8c4f2adb26e82fc059e98dbfb))
* **home:** featuretabs image 🐛 ([#3498](https://github.com/pierreb-devkit/Vue/issues/3498)) ([67bbde3](https://github.com/pierreb-devkit/Vue/commit/67bbde34b5b96ec7853004440f679b751e9437eb))
* **jsdoc:** align ERRORS.md wording with guardrail (new or modified functions) ([5db5e65](https://github.com/pierreb-devkit/Vue/commit/5db5e656cec3fd96e8859b70c446dfcf4ecc4b8b))
* **jsdoc:** fix JSDoc accuracy and remove stray /pr reference ([22f8f48](https://github.com/pierreb-devkit/Vue/commit/22f8f483fb1627758591e33d42837a5a2cef64bf))
* **jsdoc:** fix pageRequest [@returns](https://github.com/returns) description to match actual return value ([ed8bc1d](https://github.com/pierreb-devkit/Vue/commit/ed8bc1d3cc5e02c36041a0add07b92286df9f6e7))
* **jsdoc:** standardize on [@returns](https://github.com/returns) (canonical JSDoc tag) across docs and src ([1876e49](https://github.com/pierreb-devkit/Vue/commit/1876e498a416bdab09a9c8ede43df992921dac60))
* **pr-skill:** add git push -f deny pattern and fix bug report placeholder ([8dffffa](https://github.com/pierreb-devkit/Vue/commit/8dffffa10e5435dc54e67250a568b2dda75e5640))
* **pr-skill:** add text language tag to pseudocode fence (MD040) ([77e06ba](https://github.com/pierreb-devkit/Vue/commit/77e06badb13b1d5f2d49cfb418ae2c31a70950a8))
* **pr-skill:** address bot review feedback on pr skill ([8e03358](https://github.com/pierreb-devkit/Vue/commit/8e03358dd8d6eaf1dc3c9d79f199a7b089118b5f))
* **pr-skill:** address Copilot review pass 2 ([57a5941](https://github.com/pierreb-devkit/Vue/commit/57a5941c2e40736966edabb1f515562ef241c6a6))
* **pr-skill:** clarify draft PR scope — bots trigger only after gh pr ready ([a7cbb3c](https://github.com/pierreb-devkit/Vue/commit/a7cbb3c26b508d5571dd85ef0f0f809ee31f7b63))
* **release:** move ci flag to release-it config, add .release-it.json ([2895d7d](https://github.com/pierreb-devkit/Vue/commit/2895d7d8df3e7297f5f169a43ac9a35c3a7a639b))
* remove duplicate test script, delete orphaned .release-it.json ([ec7d0ab](https://github.com/pierreb-devkit/Vue/commit/ec7d0ab67a4bbfeca847eae996c31cdcb3eceb21))
* **seo:** address Copilot review feedback on seoInjectPlugin ([ad71ae2](https://github.com/pierreb-devkit/Vue/commit/ad71ae250e7c4871df6492d9fe55b89907ab42b3))
* **seo:** address second round of Copilot feedback ([c676a14](https://github.com/pierreb-devkit/Vue/commit/c676a14661b1f3ce9bcdde80f5b3cb615bf94508))
* **seo:** make meta tags conditional and harden head injection ([5ac2518](https://github.com/pierreb-devkit/Vue/commit/5ac251828e2e3212d20202f6a603f880a15ac8c3))
* **settings:** deny git switch to main/master branches ([03ab597](https://github.com/pierreb-devkit/Vue/commit/03ab597e70e5f7c0bd82330951ca9ec80543cf73))
* **theme:** isDark accepts boolean and string, fix regression for isDark(true) ([8fb05f8](https://github.com/pierreb-devkit/Vue/commit/8fb05f8b3157406a4e55a1dcc907972ef3228eee))
* **theme:** isDark accepts only string, light by default, remove boolean legacy ([6599c76](https://github.com/pierreb-devkit/Vue/commit/6599c76ffda2cc7eabf5811ca3c02153e4bf67b8))
* **theme:** isDark now returns false for 'light', aligns logic with JSDoc ([df69430](https://github.com/pierreb-devkit/Vue/commit/df694306247f73392c7321ab2bed328ff8800c46))


### Features

* **app,core,config:** header option and design adjustments ✨ ([#3485](https://github.com/pierreb-devkit/Vue/issues/3485)) ([819aa1d](https://github.com/pierreb-devkit/Vue/commit/819aa1d5244e9759700037d6106af59d195850d2))
* **core,home,helpers,config:** refresh style and homegeise strucutres ✨ ([2974ff3](https://github.com/pierreb-devkit/Vue/commit/2974ff3a59bac46906985d0d9b9c3388fc755512))
* **core,home,helpers,config:** refresh style and homegeise strucutres ✨ ([#3486](https://github.com/pierreb-devkit/Vue/issues/3486)) ([925ad88](https://github.com/pierreb-devkit/Vue/commit/925ad88ce79bb9f1d8dbaf94828cfc2aca62266c))
* **home,config:** handle overloap of hereo with every component ✨ ([#3488](https://github.com/pierreb-devkit/Vue/issues/3488)) ([c38e2f6](https://github.com/pierreb-devkit/Vue/commit/c38e2f673087d39aadc5457e75cd8bf30107561d))
* **home:** rework components ✨ ([a452f02](https://github.com/pierreb-devkit/Vue/commit/a452f0293725a16315825c1176bd067624966cbe))
* **pr-skill:** make monitoring loop explicitly autonomous with polling ([b9b8373](https://github.com/pierreb-devkit/Vue/commit/b9b8373fcef2208ad3d859c4cb82e485b3eb7e15))
* **seo:** add full SEO support configurable per project ([2bc7796](https://github.com/pierreb-devkit/Vue/commit/2bc77965cfe6daab7524130267f6b7e718d8f275))
* **tooling:** add /pr skill with full PR lifecycle ([d5fefde](https://github.com/pierreb-devkit/Vue/commit/d5fefde786f791f805209429381669fef96f16d3))

## [1.3.1](https://github.com/weareopensource/Vue/compare/v1.3.0...v1.3.1) (2026-01-01)


### Bug Fixes

* **workflow:** dependabot 🐛 ([#3465](https://github.com/weareopensource/Vue/issues/3465)) ([1043727](https://github.com/weareopensource/Vue/commit/1043727a3f46a311f4c44b2a0c4da61e27a43dac))

# [1.3.0](https://github.com/weareopensource/Vue/compare/v1.2.0...v1.3.0) (2025-11-22)


### Bug Fixes

* **app:** fix footer margin with nav 🐛 ([#2065](https://github.com/weareopensource/Vue/issues/2065)) ([04ad24a](https://github.com/weareopensource/Vue/commit/04ad24ab0bfc0a2a1617b66cff55dac7a6c0b755))
* **app:** main padding with footer enabled 🐛 ([#1769](https://github.com/weareopensource/Vue/issues/1769)) ([0ed03c3](https://github.com/weareopensource/Vue/commit/0ed03c39436a5dae023b2f00ea14e730c4829e73))
* **app:** main, prevent padding errors 🐛 ([#1767](https://github.com/weareopensource/Vue/issues/1767)) ([b1b97f1](https://github.com/weareopensource/Vue/commit/b1b97f187f53403532679e987561cc6be23501c1))
* **auth:** signup redirection 🐛 ([#2062](https://github.com/weareopensource/Vue/issues/2062)) ([7852cb1](https://github.com/weareopensource/Vue/commit/7852cb16543c1b5c099e13c61ad4a749ca5fefbe))
* **core:** iflogged option 🐛 ([#1765](https://github.com/weareopensource/Vue/issues/1765)) ([85a78f0](https://github.com/weareopensource/Vue/commit/85a78f0df83da57d2eb59dc9f8ee1b1fa4ea2c45))
* **core:** loggin option 🐛 ([#1784](https://github.com/weareopensource/Vue/issues/1784)) ([f23764e](https://github.com/weareopensource/Vue/commit/f23764ef0556ff942c27dcff58a385588b55c946))
* **core:** navigation dropdown position, prevision bug in vuetify side 🐛 ([#1766](https://github.com/weareopensource/Vue/issues/1766)) ([e1a4d59](https://github.com/weareopensource/Vue/commit/e1a4d591fc42d868910ee6e8cf4a7a7f730d3f0d))
* **global:** clean warnings 🐛 ([#2378](https://github.com/weareopensource/Vue/issues/2378)) ([ee92c16](https://github.com/weareopensource/Vue/commit/ee92c16baa6c34ee9878a1577906d6a9e88bf55c))
* **home:** island 🐛 ([#2493](https://github.com/weareopensource/Vue/issues/2493)) ([b1e76f8](https://github.com/weareopensource/Vue/commit/b1e76f8c942817cdd8db3e89cac1f89dcc54f31b))
* **home:** links & navigation regressions 🐛 ([#2435](https://github.com/weareopensource/Vue/issues/2435)) ([67bf860](https://github.com/weareopensource/Vue/commit/67bf860d64e3df950a7e6af9ef44fe58ec6343cd))
* **home:** padding 🐛 ([#2494](https://github.com/weareopensource/Vue/issues/2494)) ([e974d8a](https://github.com/weareopensource/Vue/commit/e974d8a50e21b2ae732e724ea5131f4641ddf280))
* package.json & package-lock.json to reduce vulnerabilities ([#3382](https://github.com/weareopensource/Vue/issues/3382)) ([1037ac8](https://github.com/weareopensource/Vue/commit/1037ac88599b314a2ede8518598ae99931b88783))
* **tasks:** add button 🐛 ([#1990](https://github.com/weareopensource/Vue/issues/1990)) ([ffdcb76](https://github.com/weareopensource/Vue/commit/ffdcb76a37521a53dbe97d87388bbde3221a1acb))
* **tasks:** redirections 🐛 ([#2063](https://github.com/weareopensource/Vue/issues/2063)) ([312162f](https://github.com/weareopensource/Vue/commit/312162fe51ae03e9b5af2f26c1e54e33f96a4486))
* **users:** fix avatar component 🐛 ([#1862](https://github.com/weareopensource/Vue/issues/1862)) ([d914e80](https://github.com/weareopensource/Vue/commit/d914e800cf155b383faf73463eee4dde6a07ccd2))


### Features

* **core:** datatable ✨ ([#2064](https://github.com/weareopensource/Vue/issues/2064)) ([d72a662](https://github.com/weareopensource/Vue/commit/d72a6624c6e0fdb34404a858052a81ae9faa8e67))
* **core:** mobile naigation review ✨ ([#2437](https://github.com/weareopensource/Vue/issues/2437)) ([3a083ab](https://github.com/weareopensource/Vue/commit/3a083ab4b49ef5c5f939a0b61ffc223406c9f37c))
* **global:** upgrade deps ✨ ([#1902](https://github.com/weareopensource/Vue/issues/1902)) ([af33b9c](https://github.com/weareopensource/Vue/commit/af33b9ce428dcd4b25ad94f24669e68ac02c9988))
* **home:** add timeline component and review slideshow ✨ ([#2590](https://github.com/weareopensource/Vue/issues/2590)) ([d910bfb](https://github.com/weareopensource/Vue/commit/d910bfb416f4f40817cb332f6d8b3b0ab4efa0ff))
* **home:** dynamic island ✨ ([#2492](https://github.com/weareopensource/Vue/issues/2492)) ([dcf754f](https://github.com/weareopensource/Vue/commit/dcf754fb87f7e7a44964c5020e3385a91dc5055a))
* **home:** refactor all components ✨ ([#2487](https://github.com/weareopensource/Vue/issues/2487)) ([12d59dd](https://github.com/weareopensource/Vue/commit/12d59dddf05b3220a404d82ad0c08ffc67b9041c))
* **plugin:** migrate from matomo to posthog ✨ ([#2436](https://github.com/weareopensource/Vue/issues/2436)) ([2668bb1](https://github.com/weareopensource/Vue/commit/2668bb1eff530ccb28190b51a6ec14d4fa483f06))

# [1.2.0](https://github.com/weareopensource/Vue/compare/v1.1.1...v1.2.0) (2022-05-28)

[Migration to vue 3 documentation, beta](https://github.com/weareopensource/Vue/blob/master/VUE3MIGRATION.md)

### Bug Fixes

- **home:** changelog exit error 🐛 ([#1737](https://github.com/weareopensource/Vue/issues/1737)) ([43c1a6a](https://github.com/weareopensource/Vue/commit/43c1a6a106dca844dfdf9ce58d5e3115d35b97fb))
- **home:** color migration due to vue3 🐛 ([#1756](https://github.com/weareopensource/Vue/issues/1756)) ([5a7bd48](https://github.com/weareopensource/Vue/commit/5a7bd4806dcc122d0322252884cf9015a5dfc4d9))
- **home:** components colors dut to vue3 🐛 ([#1761](https://github.com/weareopensource/Vue/issues/1761)) ([4c724a2](https://github.com/weareopensource/Vue/commit/4c724a2e7b15465c099f353b1409a5c7fbb8f6e1))
- **home:** footer 🐛 ([#1749](https://github.com/weareopensource/Vue/issues/1749)) ([8068534](https://github.com/weareopensource/Vue/commit/8068534a8bf5e86969ba9202b19fa011f7181ee1))
- **home:** logo component to v-img 🐛 ([#1762](https://github.com/weareopensource/Vue/issues/1762)) ([2bbbbc9](https://github.com/weareopensource/Vue/commit/2bbbbc944bad340d1e0da6ce0b3e204a64eac66f))

### Features

- **auth, home, tasks, users:** footer enabled from router ✨ ([#1750](https://github.com/weareopensource/Vue/issues/1750)) ([976a6e4](https://github.com/weareopensource/Vue/commit/976a6e423d67f10ffad41f9cd79a10999770a084))
- **lib, app, home:** add vue 3 meta example ✨ ([#1755](https://github.com/weareopensource/Vue/issues/1755)) ([f7f3132](https://github.com/weareopensource/Vue/commit/f7f31326ee7ba588f0e7f5b308d1861240e38609))

## [1.1.1](https://github.com/weareopensource/Vue/compare/v1.1.0...v1.1.1) (2022-05-24)

### Features

Migration to vue 3, old stack on vue 2 migration tutorial in WIP

### Bug Fixes

- **build:** eslint 🐛 ([#1410](https://github.com/weareopensource/Vue/issues/1410)) ([ae3e264](https://github.com/weareopensource/Vue/commit/ae3e264ea441f892369d0523979c521e8e04c45a))
- **dependencies:** fix deps upgrade to vue 3 🐛 ([#1654](https://github.com/weareopensource/Vue/issues/1654)) ([8f2fffe](https://github.com/weareopensource/Vue/commit/8f2fffea4cbd50dcac21782ea8573832e6680388))
- **deps:** vuetify loader to webpack-plugin-vuetify 🐛 ([#1725](https://github.com/weareopensource/Vue/issues/1725)) ([af2533e](https://github.com/weareopensource/Vue/commit/af2533ed8374bcafb8057d376a56873ac324a579))
- **global:** eslint rules 🐛 ([#1483](https://github.com/weareopensource/Vue/issues/1483)) ([6e13b3d](https://github.com/weareopensource/Vue/commit/6e13b3d50a80d4fada23b244d60e6934637ee4aa))
- **lib:** plugins marked import 🐛 ([#1570](https://github.com/weareopensource/Vue/issues/1570)) ([4c802d2](https://github.com/weareopensource/Vue/commit/4c802d258fe62f4e1206d01c040f04593c6fb445))
- package.json & package-lock.json to reduce vulnerabilities ([#1551](https://github.com/weareopensource/Vue/issues/1551)) ([55a627f](https://github.com/weareopensource/Vue/commit/55a627f086815256b6908580f538acb40c3e3da3))
- **home:** imports order 🐛 ([#1339](https://github.com/weareopensource/Vue/issues/1339)) ([6d9de94](https://github.com/weareopensource/Vue/commit/6d9de94b6914de2e6c1024e668f7e882c95a5e05))
- **package:** npm version 🐛 ([#1503](https://github.com/weareopensource/Vue/issues/1503)) ([6ca9ae4](https://github.com/weareopensource/Vue/commit/6ca9ae4d39a2c85fcb066d0c3fb11ddf21285261))
- **scripts:** config generator 🐛 ([#1519](https://github.com/weareopensource/Vue/issues/1519)) ([72453a3](https://github.com/weareopensource/Vue/commit/72453a38981ffca564591acd5372db0e7f463e15))
- package.json & package-lock.json to reduce vulnerabilities ([#1319](https://github.com/weareopensource/Vue/issues/1319)) ([9c02619](https://github.com/weareopensource/Vue/commit/9c02619b0fef113a0103bac60de6df345036f88b))

# [1.1.0](https://github.com/weareopensource/Vue/compare/v1.0.0...v1.1.0) (2021-04-30)

### Bug Fixes

- **\_app:** home 🐛 ([5d502f0](https://github.com/weareopensource/Vue/commit/5d502f05b816ca5f29dca0b8bae709c3252da16a))
- **app:** fix padding adjustment on mobile 🐛 ([576ff32](https://github.com/weareopensource/Vue/commit/576ff32e9a65d5f3f9e0b274bd4b58c67b2dd1af))
- **auth:** fix wrong redirections 🐛 ([5ff9074](https://github.com/weareopensource/Vue/commit/5ff90740d600752f9e3195bc65084d1516cf88e8))
- **auth:** sign in up redirection 🐛 ([4f5925d](https://github.com/weareopensource/Vue/commit/4f5925d3781f2e0c795f41a6c243d78ca5ffa8e1))
- **dependencies:** adjustment on versions 🐛 ([01cbddb](https://github.com/weareopensource/Vue/commit/01cbddb806559aed0cdd5adece5675d52a408b1f))
- **dependencies:** downgrade sass & webpack 🐛 ([#1109](https://github.com/weareopensource/Vue/issues/1109)) ([17bd2ac](https://github.com/weareopensource/Vue/commit/17bd2ac3cbdd9b8b34d45544d6f3a299f59d252d))
- **dependencies:** merge 🐛 ([ac5941f](https://github.com/weareopensource/Vue/commit/ac5941f13936336ef193bababe1c5be0100ac992))
- **dependencies:** temp downgrade sass-loader, vue comp 🐛 ([19b2c9f](https://github.com/weareopensource/Vue/commit/19b2c9fe6bd3bea538e5005b4eed7ccd35e07b97))
- **eslint:** fix eslint / prettier compatibilites 🐛 ([3c3c008](https://github.com/weareopensource/Vue/commit/3c3c008dccda3b4a833fcabcd50d8c2c9a2b9290))
- **eslint:** indent 🐛 ([80522b1](https://github.com/weareopensource/Vue/commit/80522b198c247cffd733433ea56bac04ae1f29ee))
- **home:** article example config 🐛 ([8a35f60](https://github.com/weareopensource/Vue/commit/8a35f6085c1add5f0729839ec1d9de6fac04bc22))
- **home:** banner button 🐛 ([0b021ec](https://github.com/weareopensource/Vue/commit/0b021ec51ba116e83a835d19c6a776ad56e39beb))
- **home:** fix slideshow font size on mobile 🐛 ([c0c585d](https://github.com/weareopensource/Vue/commit/c0c585d3291340c6a633174674dd7d01c61f0f98))
- **home:** fix status display on safari by simplifying it 🐛 ([467badc](https://github.com/weareopensource/Vue/commit/467badc7d7a4d6ab95fe492835ed6aa79e48d587))
- **home:** invert animation, not on text, only on cards 🐛 ([23a5e78](https://github.com/weareopensource/Vue/commit/23a5e78dad64a07bd4a403fadb60c535c5de8192))
- **home:** page subscription button 🐛 ([#1110](https://github.com/weareopensource/Vue/issues/1110)) ([139e806](https://github.com/weareopensource/Vue/commit/139e8066a88ce6fa2f3df09c99d693ed511983c4))
- **home:** wrong merge 🐛 ([caa1b0d](https://github.com/weareopensource/Vue/commit/caa1b0d697134c10c36b719cd220b62aa7078c47))
- **home, subscriptions:** remove subscriptions, lite code, ghost blog switch 🐛 ([9bf6778](https://github.com/weareopensource/Vue/commit/9bf6778d8702cbba84eaca1859c2c289db7b9f86))
- **homes:** fix pages colors 🐛 ([ccac6cd](https://github.com/weareopensource/Vue/commit/ccac6cdb7a60daeccff83995b89c6ba561413d97))
- **lib:** matomo fix indent 🐛 ([fe1e921](https://github.com/weareopensource/Vue/commit/fe1e9210f615e45bfca3b5cd618062095f0a1d8a))
- **prettier:** fix prettier config 🐛 ([51df161](https://github.com/weareopensource/Vue/commit/51df1615edd649189b3fec69b53389f7d53b83dc))
- **tasks:** speed dial vuetify bug 🐛 ([f974092](https://github.com/weareopensource/Vue/commit/f9740921a11e82b39a941898e3c3f6ac8fcc0552))
- **users:** avatar gravatar wrong margin 🐛 ([d585ab9](https://github.com/weareopensource/Vue/commit/d585ab9da38533569a22b07f13fe6925ad67e485))
- **users:** avatars margin 🐛 ([7d241c6](https://github.com/weareopensource/Vue/commit/7d241c6f3875586035012ed90feae169ab20c14b))
- **users:** pagination example double call 🐛 ([b2501d2](https://github.com/weareopensource/Vue/commit/b2501d2d55c0f7f31638683ddfec4d64c0157113))
- **users:** roles update fix 🐛 ([8b39c00](https://github.com/weareopensource/Vue/commit/8b39c00d3717ef4ff280acc38f0e687d25c4b0f3))
- package.json & package-lock.json to reduce vulnerabilities ([f94b0c4](https://github.com/weareopensource/Vue/commit/f94b0c46c0c7df1c17d459bcd98051a0103cc255))

### Features

- **app:** auto define tab title from routes name ✨ ([b68bc03](https://github.com/weareopensource/Vue/commit/b68bc03af972555a549978663ba3ac5a90ea0945))
- **auth:** init apple oAuth option ✨ ([a9837ae](https://github.com/weareopensource/Vue/commit/a9837ae3654c254b60b9a9aabbd0d113e089f184))
- **auth:** init google oAuth option ✨ ([d0aab7a](https://github.com/weareopensource/Vue/commit/d0aab7aa6eff5211d5b3748e9a0777e22d62a2b9))
- **auth:** password reset ✨ ([2278a27](https://github.com/weareopensource/Vue/commit/2278a27603d30a246e07c9b2bc1cb59626109973))
- **auth, config:** sign in/up redirect option ✨ ([fa06db0](https://github.com/weareopensource/Vue/commit/fa06db0455798010a14e6fa383e6227edc667be7))
- **config:** upgrade temporal background example to big sur ✨ ([be9ff59](https://github.com/weareopensource/Vue/commit/be9ff59142758a7c5b9ee74f7c07b9193adc09d3))
- **config, auth:** handling oauth error on client side ✨ ([0ea6d65](https://github.com/weareopensource/Vue/commit/0ea6d653e6bc63fc0cf4e994565c64bbe50ffb46))
- **config, docker:** switch auth preset to conf only ✨ ([92315ff](https://github.com/weareopensource/Vue/commit/92315ff7ff47387651448b4efcc24ce5b0e0f072))
- **config, home:** add slideshow component ✨ ([5cb019d](https://github.com/weareopensource/Vue/commit/5cb019dccb5091743ffb5ca852faa2dfc9656c57))
- **config, plugins, app, home:** init meta example ✨ ([11016de](https://github.com/weareopensource/Vue/commit/11016def9881b3c1ed4449c20476bb02884bbb13))
- **core, global:** add colors option for nav button, and order by roles ✨ ([ca2765a](https://github.com/weareopensource/Vue/commit/ca2765afecaafc4bd6c7027a9ab834ca75185a1d))
- **docker:** add oauth activation option ✨ ([e66ac32](https://github.com/weareopensource/Vue/commit/e66ac3266cc2e3d7fc96eb70307657124a3d02e0))
- **global:** add apple touch icon ✨ ([46b2129](https://github.com/weareopensource/Vue/commit/46b2129823c71715999a1b5800d4cb583edcc09b))
- **global:** mobile width optimizaiton ✨ ([c9215c4](https://github.com/weareopensource/Vue/commit/c9215c40038773b8ed35a396a9a7b2eb38574538))
- **global:** style review ✨ ([332da3d](https://github.com/weareopensource/Vue/commit/332da3d16b68342b0a08f01695daddba06621b68))
- **home:** abouts width config ✨ ([4e17f7e](https://github.com/weareopensource/Vue/commit/4e17f7e1731b839c47fc739c07803de5265ec38e))
- **home:** add colors option for phone slideshow ✨ ([e914d59](https://github.com/weareopensource/Vue/commit/e914d5978c61ce4562ac032dc0844b28b2b3cfe4))
- **home:** add comoponent and docs every component with ex ✨ ([a9b136a](https://github.com/weareopensource/Vue/commit/a9b136aa956adc79a59acb4f043de4d47d0bd277))
- **home:** add interval option to carousel ✨ ([5fd45d7](https://github.com/weareopensource/Vue/commit/5fd45d79c5e1bfe347fe2b28201056e705721148))
- **home:** add pages reader example, cgu & legals ✨ ([d1bb2b5](https://github.com/weareopensource/Vue/commit/d1bb2b55d5ac72104f7f43be9b3f2532ccf6d4f0))
- **home:** add status option next to logo ✨ ([05d34be](https://github.com/weareopensource/Vue/commit/05d34be622da8a9bef9e9975b258ed9b558e84b4))
- **home:** add title color option for slideshow ✨ ([2f479e7](https://github.com/weareopensource/Vue/commit/2f479e71d44da5e094eb014f47fa8c5c811d9575))
- **home:** clean changelog display ✨ ([8e5622a](https://github.com/weareopensource/Vue/commit/8e5622a95343150c98ae1f589aefe8d6cdabd770))
- **home:** features color option ✨ ([e3708b9](https://github.com/weareopensource/Vue/commit/e3708b9397498a645b88f9d9a735df6056ada1ca))
- **home:** improve slideshow component (dark/light/fulltext) ✨ ([8b729e0](https://github.com/weareopensource/Vue/commit/8b729e0585e0e28ff75c01eff1ddd9ba222d7165))
- **home:** page ✨ ([ffed30c](https://github.com/weareopensource/Vue/commit/ffed30cb013a0c31d59114337c6e934a97ebc7ae))
- **home:** set app name for home tab title ✨ ([b08c9c6](https://github.com/weareopensource/Vue/commit/b08c9c612e21cc8465bec9287d7c61c05017c93e))
- **home, config:** fix eslint & changelog ✨ ([8603e86](https://github.com/weareopensource/Vue/commit/8603e860a1d25b9ce8e55b30b49dc3f0fd670351))
- **public:** set waos favicon ✨ ([7f4c7c5](https://github.com/weareopensource/Vue/commit/7f4c7c583f65ce2aabab39bb5925b177026dded7))
- **subscriptions:** add admin panel ✨ ([8541fc6](https://github.com/weareopensource/Vue/commit/8541fc65970477a88a918713bc44c949d17b213f))
- **subscriptions:** switch new to checkbox ✨ ([d44bd48](https://github.com/weareopensource/Vue/commit/d44bd48f0c9755a1ee8be8ae5c67d185e5f6ddc6))
- **users:** add example of upload code in comment ✨ ([2428893](https://github.com/weareopensource/Vue/commit/2428893121ca42047b3149def303c1bfea1ef267))
- **users:** user list pagination example ✨ ([e848ab5](https://github.com/weareopensource/Vue/commit/e848ab582c40ec9230590ea08b00d8b07dd42f31))
- **users, global:** add user roles mngt & user admin section ✨ ([10fb83b](https://github.com/weareopensource/Vue/commit/10fb83b2773760d8125acad4fa32200e8bdaf667)), closes [#155](https://github.com/weareopensource/Vue/issues/155) [#609](https://github.com/weareopensource/Vue/issues/609)
- **users, home:** init team page members ✨ ([72954cf](https://github.com/weareopensource/Vue/commit/72954cf12ee2aebaece8434244402a7515f04772))

# 1.0.0 (2020-07-25)

### Bug Fixes

- **app:** fix interceptors to redirect if 401 🐛 ([98357b6](https://github.com/weareopensource/Vue/commit/98357b68da3e0a5363f2306428a928aba3a0f8b8))
- **build:** config 🐛 ([a48f514](https://github.com/weareopensource/Vue/commit/a48f51484b261cf99e92c6c0653d79ff986caaee))
- **build:** fix no console error on build (disable for the moment) 🐛 ([baa5c8a](https://github.com/weareopensource/Vue/commit/baa5c8a8bedc8ce27c48be147658bfa858a25808))
- **config, core:** fix design colors 🐛 ([309675e](https://github.com/weareopensource/Vue/commit/309675e36f5153e1a33079fee98e700b4a06c2a9))
- **core:** fix navigation duplicate\$ 🐛 ([3d4779f](https://github.com/weareopensource/Vue/commit/3d4779f83990edf915fa76b1292f4316370c3dd4))
- **core:** signin disapear 🐛 ([68a2a00](https://github.com/weareopensource/Vue/commit/68a2a000c5cd471ce42203bd9934ee108668f348))
- **core, app:** signin failed notif, signout hide button 🐛 ([a26edc9](https://github.com/weareopensource/Vue/commit/a26edc9c27b2a58bc385c932fd31de29b6020c06))
- **core, home, config:** fix home page displays 🐛 ([64f584b](https://github.com/weareopensource/Vue/commit/64f584ba5c77faf929f659ce69aef381b4fd15ea))
- **dependencies:** fix package lock 🐛 ([b84db5c](https://github.com/weareopensource/Vue/commit/b84db5c132a54c993a514cfe21f36c9ad86d058c))
- **docker:** fix docker hook 🐛 ([429e55a](https://github.com/weareopensource/Vue/commit/429e55af1b2a48460ff41d782946c775f7ef9b81))
- **docker:** fix hook 🐛 ([76af2ab](https://github.com/weareopensource/Vue/commit/76af2abbd3911e5c00540beac87a8ed85ac1e83b))
- **docker:** fix NODE ENV on build 🐛 ([09fc80c](https://github.com/weareopensource/Vue/commit/09fc80c81f0f09b60072462092addf935483fcc8))
- **docker:** hook adjust args 🐛 ([a99979f](https://github.com/weareopensource/Vue/commit/a99979f2f64c31c3fc622215896787b18d05ba49))
- **gitignore:** ignore generated conf 🐛 ([4be0db9](https://github.com/weareopensource/Vue/commit/4be0db94231cf90f74b3d387537a2f1ec46efe95))
- **global:** delete useless files 🐛 ([4dfede1](https://github.com/weareopensource/Vue/commit/4dfede12f7c71e898211efd24b94bcd69836ab08))
- **global:** fix Readme 🐛 ([a93aa9f](https://github.com/weareopensource/Vue/commit/a93aa9f295a7407f570380181a47785d8c999552))
- **global:** refactor new lint rules 🐛 ([be4cd31](https://github.com/weareopensource/Vue/commit/be4cd31bf7a3374154b2b82741c8603e785dcd4d))
- **home:** backgorund max height limited 🐛 ([97fe2ac](https://github.com/weareopensource/Vue/commit/97fe2ac844f9d232feb7fa9263f49cfe376ebbc2))
- **home:** dark light theme fix 🐛 ([5eb4d17](https://github.com/weareopensource/Vue/commit/5eb4d175795fdac926a52266120bd30c0d8e8aec))
- **home:** dynamic background 🐛 ([7ea0f75](https://github.com/weareopensource/Vue/commit/7ea0f75db2f935818724a78e7ece42511d5acca7))
- **home:** fix background image in homepage 🐛 ([6c70079](https://github.com/weareopensource/Vue/commit/6c70079af9bf875400404624b04ade3dcd6f5abe))
- **home:** fix critical erros 🐛 ([379dfea](https://github.com/weareopensource/Vue/commit/379dfeaaae248ea3b67b1f2470479c04d7ff3cba))
- **home:** fix end links 🐛 ([ff78859](https://github.com/weareopensource/Vue/commit/ff7885944c693c938a9d72ebb1e8b23fee73c198))
- **home:** fix releases calc & features centering 🐛 ([1dbf416](https://github.com/weareopensource/Vue/commit/1dbf4164bf1a54c087294ac073293ad20e929c48))
- **home:** line break line space in contact mail 🐛 ([13b5ea4](https://github.com/weareopensource/Vue/commit/13b5ea44205d2611e7e9dfafdf485f25e92bdd48))
- **home:** logo aspect ratio review 🐛 ([b000e16](https://github.com/weareopensource/Vue/commit/b000e16f0f2b31bd12b67a804619efb1373bc6cb))
- **home:** style fix 🐛 ([706f1ca](https://github.com/weareopensource/Vue/commit/706f1cacda97a4b159121813e6443845279c8062))
- **hook fix:** fix docker hook for docker hub 🐛 ([17f6e59](https://github.com/weareopensource/Vue/commit/17f6e59218a28569fc774ca00d73747faf9820a7))
- **release:** url 🐛 ([d920bc3](https://github.com/weareopensource/Vue/commit/d920bc371d26acf80ada17193710f3ff0586bc88))
- package.json & package-lock.json to reduce vulnerabilities ([a11f1b5](https://github.com/weareopensource/Vue/commit/a11f1b5e4a3d0f08c370e97006cc4e46284e7fcc))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([0265838](https://github.com/weareopensource/Vue/commit/0265838b9ed596b2ad32a7c9bcf0239553b4e0ac))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([8f924f6](https://github.com/weareopensource/Vue/commit/8f924f660602e78739008245167b1d6175bfb5bb))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([e96ff6e](https://github.com/weareopensource/Vue/commit/e96ff6e551549058b78a23ff8d17aee0ca00d40c))
- **tasks:** fix length test 🐛 ([6a6a3dc](https://github.com/weareopensource/Vue/commit/6a6a3dc3bc665ce8d2ca9add25f337265ec94f6f))
- **tasks:** fix merge 🐛 ([e3eeefa](https://github.com/weareopensource/Vue/commit/e3eeefa1daab64fa3e64f8728449135d6b049688))
- **tasks:** fix missing mapGetters 🐛 ([326f851](https://github.com/weareopensource/Vue/commit/326f8517845ac7474dbbc92ad1c6ee845f85d6e7))
- **tasks:** fix switch from create to edit mode 🐛 ([6ac7000](https://github.com/weareopensource/Vue/commit/6ac70000324605162b86133f7962cbf7b66df500))
- **tasks:** fix update 🐛 ([01da760](https://github.com/weareopensource/Vue/commit/01da7604c32427ea7bdf78d1ac7366065d9db1d4))
- **tasks:** remove old console log 🐛 ([b1aeb58](https://github.com/weareopensource/Vue/commit/b1aeb5880ce14ce1b5b08cea371a67bcb4ec7213))
- **tasks:** remove useless code 🐛 ([a28704b](https://github.com/weareopensource/Vue/commit/a28704bcab3ed12b46b7287eb9d7bed65d60c209))
- **tasks:** warning router 🐛 ([ee6a455](https://github.com/weareopensource/Vue/commit/ee6a4553c9ee7fd85af6077b6449030172393f8b))
- package.json & package-lock.json to reduce vulnerabilities ([4eecc65](https://github.com/weareopensource/Vue/commit/4eecc65854431f1c6d7e15270924fab7c75f45db))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([e5b7bf8](https://github.com/weareopensource/Vue/commit/e5b7bf8b4e93404b8ddf3857a1be511a45c11d29))

### Features

- **all:** init ✨ ([8e1e976](https://github.com/weareopensource/Vue/commit/8e1e9768111622bfb9998c09a4850db453d536b0))
- **app:** add notifications based on request status ✨ ([4f91b52](https://github.com/weareopensource/Vue/commit/4f91b5291e60b26c6a1a399aedc1ab9163bab804))
- **auth:** add signup ✨ ([0b0b6b2](https://github.com/weareopensource/Vue/commit/0b0b6b238a848244bac281f1c1cf3c3c8514d00e))
- **auth:** imrpove auth rules ✨ ([44bc194](https://github.com/weareopensource/Vue/commit/44bc194bc2e4d86cd990badac9c5b7a026d63d31))
- **config:** add api in configuration ✨ ([3884fea](https://github.com/weareopensource/Vue/commit/3884fead2f808292f3064195963f4f7e5ddfc2e0))
- **config:** add port management for dev env ✨ ([b18712e](https://github.com/weareopensource/Vue/commit/b18712e81dd44ef94f4555512ea47ce94db2ec47))
- **config, helpers, core, app:** auto theme dark light ✨ ([a280655](https://github.com/weareopensource/Vue/commit/a280655d18ec48d66fd5e140538e9be2afa9ba3e))
- **config, plugins:** init matomo example for analytics ✨ ([51ba7cb](https://github.com/weareopensource/Vue/commit/51ba7cbcc4b4880a1c64debacc8469bc25ac4ee5))
- **core:** add custom top menu & tooltips ✨ ([3e493ef](https://github.com/weareopensource/Vue/commit/3e493ef55e5b78110800bf6cec882a9779a332b4))
- **core:** add left top menu ✨ ([8a9c3e4](https://github.com/weareopensource/Vue/commit/8a9c3e4d9080bbb5b7f1e7c6a2bcb59312c7e372))
- **core:** add option to display nav or not only if user is logged ✨ ([ec9b0ab](https://github.com/weareopensource/Vue/commit/ec9b0ab253d3f3c41bcd6378345a8f8555240800))
- **core:** manage dropdown menu for social links on phone ✨ ([f55d78b](https://github.com/weareopensource/Vue/commit/f55d78b7536bdd450394e3f3aec448e306872c3a))
- **core, auth:** add sign in up display option ✨ ([6a539e2](https://github.com/weareopensource/Vue/commit/6a539e2246ca16e56e0367057b17e8a18a93940b))
- **dependencies:** fix package lock ✨ ([53da080](https://github.com/weareopensource/Vue/commit/53da08022fafa3de4e3f61782abc4270040721a0))
- **deps:** clean deps package ✨ ([ea18144](https://github.com/weareopensource/Vue/commit/ea18144f07aff8445084b7c93a70bfa3629ffbce))
- **docker:** init examples ✨ ([dd88eea](https://github.com/weareopensource/Vue/commit/dd88eea331c9e43f8e89442afc9bff7d79c20a13))
- **global:** add demo ✨ ([92c9940](https://github.com/weareopensource/Vue/commit/92c9940917d536bcc6344f48135755d6d75d6e1d))
- **global:** add home page example ✨ ([1fdd24d](https://github.com/weareopensource/Vue/commit/1fdd24db741854a33bc5b0aa4cd410eadea19f3d))
- **global:** upgrade all dependencies :D ✨ ([60826e6](https://github.com/weareopensource/Vue/commit/60826e60bdaf864f4bf8baee8d7985adbbdee430))
- **global:** upgrade eslint ✨ ([266098e](https://github.com/weareopensource/Vue/commit/266098e7bafff945ffc217e4eb0f67b74311ae34))
- **home:** add blog link ✨ ([4b99849](https://github.com/weareopensource/Vue/commit/4b99849ec347f6da2c92ec71254e813e20e59307))
- **home:** add links ✨ ([7607910](https://github.com/weareopensource/Vue/commit/7607910c07a5991fc0a0e4ee69b84c9de9ac0014))
- **home:** add logo img config option ✨ ([e76423b](https://github.com/weareopensource/Vue/commit/e76423b83a422925a77fac72fff2b4360ff5db56))
- **home:** add releases changelogs & page content mngt ✨ ([8823c7a](https://github.com/weareopensource/Vue/commit/8823c7a1ad87b7ce5c2f1b229e6e55fa9b128b37))
- **home:** add stats example ✨ ([4fc06ae](https://github.com/weareopensource/Vue/commit/4fc06ae386d886185bd23cc25175942067a412e5))
- **home:** adjust home indent ✨ ([f7b767e](https://github.com/weareopensource/Vue/commit/f7b767ee13f1e2b1b2ed60bb3800dd8697bec7c1))
- **home:** auto reset contact form ✨ ([c7a8a6d](https://github.com/weareopensource/Vue/commit/c7a8a6d5ee9ce5c702ccdb9c4f2fac31bea71437))
- **home:** init markdown for texts ✨ ([af71a50](https://github.com/weareopensource/Vue/commit/af71a50f54c1f506d9a09271816955eba7586cf9))
- **home:** option on about us display ✨ ([a604a8c](https://github.com/weareopensource/Vue/commit/a604a8c00e999e3072eb0c3535f520a70747e070))
- **home:** set default background var ✨ ([91ca750](https://github.com/weareopensource/Vue/commit/91ca750459538cc9e61a37a25c982ebc395b0481))
- **home, config:** add subtitle ✨ ([4be99e5](https://github.com/weareopensource/Vue/commit/4be99e5595a168976b0150899583f1b416da864c))
- **home, config:** hide empty section links ✨ ([6f2a156](https://github.com/weareopensource/Vue/commit/6f2a156be76201e0a986bca3ecc76b2e90322aba))
- **home, core:** switch config to global config ✨ ([656c070](https://github.com/weareopensource/Vue/commit/656c070164feb8615736db3ecf41ad7ed2827c02))
- **home, plugins, config:** rework landing page ✨ ([693b695](https://github.com/weareopensource/Vue/commit/693b695ffaa90ce2e70f031ad0be07687a7e23ef))
- **middlewares:** fix and add model middleware to clean post put ✨ ([72abdc1](https://github.com/weareopensource/Vue/commit/72abdc13023423db8be51e50bd449160baa1d551))
- **subscriptions:** init ✨ ([e3f7a70](https://github.com/weareopensource/Vue/commit/e3f7a70f346866f8b9359ccce635487357a004ee))
- **tasks:** add post/put check to remove null value before request ✨ ([f3cfbf8](https://github.com/weareopensource/Vue/commit/f3cfbf8bd5a128225727dd7b4054e5792d27579f))
- **tasks:** init add/update/delete ✨ ([306625d](https://github.com/weareopensource/Vue/commit/306625d7189488318541b0258badb68262c5f28c))
- **tasks:** init tasks list :) ✨ ([7459d8a](https://github.com/weareopensource/Vue/commit/7459d8a5185fcf4fe50ea4fee5bb80d055b168d3))
- **tasks:** simplify example ✨ ([3b83f72](https://github.com/weareopensource/Vue/commit/3b83f72337214c3204222f251b9d146d3aff5e8d))

## 0.1.0 (2020-05-14)

### Features

- **all:** init ✨ ([8e1e976](https://github.com/weareopensource/Vue/commit/8e1e9768111622bfb9998c09a4850db453d536b0))
- **app:** add notifications based on request status ✨ ([4f91b52](https://github.com/weareopensource/Vue/commit/4f91b5291e60b26c6a1a399aedc1ab9163bab804))
- **auth:** add signup ✨ ([0b0b6b2](https://github.com/weareopensource/Vue/commit/0b0b6b238a848244bac281f1c1cf3c3c8514d00e))
- **auth:** imrpove auth rules ✨ ([44bc194](https://github.com/weareopensource/Vue/commit/44bc194bc2e4d86cd990badac9c5b7a026d63d31))
- **config:** add api in configuration ✨ ([3884fea](https://github.com/weareopensource/Vue/commit/3884fead2f808292f3064195963f4f7e5ddfc2e0))
- **config:** add port management for dev env ✨ ([b18712e](https://github.com/weareopensource/Vue/commit/b18712e81dd44ef94f4555512ea47ce94db2ec47))
- **config, helpers, core, app:** auto theme dark light ✨ ([a280655](https://github.com/weareopensource/Vue/commit/a280655d18ec48d66fd5e140538e9be2afa9ba3e))
- **core:** add option to display nav or not only if user is logged ✨ ([ec9b0ab](https://github.com/weareopensource/Vue/commit/ec9b0ab253d3f3c41bcd6378345a8f8555240800))
- **dependencies:** fix package lock ✨ ([53da080](https://github.com/weareopensource/Vue/commit/53da08022fafa3de4e3f61782abc4270040721a0))
- **deps:** clean deps package ✨ ([ea18144](https://github.com/weareopensource/Vue/commit/ea18144f07aff8445084b7c93a70bfa3629ffbce))
- **docker:** init examples ✨ ([dd88eea](https://github.com/weareopensource/Vue/commit/dd88eea331c9e43f8e89442afc9bff7d79c20a13))
- **global:** add demo ✨ ([92c9940](https://github.com/weareopensource/Vue/commit/92c9940917d536bcc6344f48135755d6d75d6e1d))
- **global:** add home page example ✨ ([1fdd24d](https://github.com/weareopensource/Vue/commit/1fdd24db741854a33bc5b0aa4cd410eadea19f3d))
- **global:** upgrade all dependencies :D ✨ ([60826e6](https://github.com/weareopensource/Vue/commit/60826e60bdaf864f4bf8baee8d7985adbbdee430))
- **global:** upgrade eslint ✨ ([266098e](https://github.com/weareopensource/Vue/commit/266098e7bafff945ffc217e4eb0f67b74311ae34))
- **middlewares:** fix and add model middleware to clean post put ✨ ([72abdc1](https://github.com/weareopensource/Vue/commit/72abdc13023423db8be51e50bd449160baa1d551))
- **tasks:** add post/put check to remove null value before request ✨ ([f3cfbf8](https://github.com/weareopensource/Vue/commit/f3cfbf8bd5a128225727dd7b4054e5792d27579f))
- **tasks:** init add/update/delete ✨ ([306625d](https://github.com/weareopensource/Vue/commit/306625d7189488318541b0258badb68262c5f28c))
- **tasks:** init tasks list :) ✨ ([7459d8a](https://github.com/weareopensource/Vue/commit/7459d8a5185fcf4fe50ea4fee5bb80d055b168d3))
- **tasks:** simplify example ✨ ([3b83f72](https://github.com/weareopensource/Vue/commit/3b83f72337214c3204222f251b9d146d3aff5e8d))

### Bug Fixes

- package.json, package-lock.json & .snyk to reduce vulnerabilities ([0265838](https://github.com/weareopensource/Vue/commit/0265838b9ed596b2ad32a7c9bcf0239553b4e0ac))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([8f924f6](https://github.com/weareopensource/Vue/commit/8f924f660602e78739008245167b1d6175bfb5bb))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([e96ff6e](https://github.com/weareopensource/Vue/commit/e96ff6e551549058b78a23ff8d17aee0ca00d40c))
- **app:** fix interceptors to redirect if 401 🐛 ([98357b6](https://github.com/weareopensource/Vue/commit/98357b68da3e0a5363f2306428a928aba3a0f8b8))
- **build:** config 🐛 ([a48f514](https://github.com/weareopensource/Vue/commit/a48f51484b261cf99e92c6c0653d79ff986caaee))
- **build:** fix no console error on build (disable for the moment) 🐛 ([baa5c8a](https://github.com/weareopensource/Vue/commit/baa5c8a8bedc8ce27c48be147658bfa858a25808))
- **config, core:** fix design colors 🐛 ([309675e](https://github.com/weareopensource/Vue/commit/309675e36f5153e1a33079fee98e700b4a06c2a9))
- **core:** fix navigation duplicate\$ 🐛 ([3d4779f](https://github.com/weareopensource/Vue/commit/3d4779f83990edf915fa76b1292f4316370c3dd4))
- **core, home, config:** fix home page displays 🐛 ([64f584b](https://github.com/weareopensource/Vue/commit/64f584ba5c77faf929f659ce69aef381b4fd15ea))
- **dependencies:** fix package lock 🐛 ([b84db5c](https://github.com/weareopensource/Vue/commit/b84db5c132a54c993a514cfe21f36c9ad86d058c))
- **gitignore:** ignore generated conf 🐛 ([4be0db9](https://github.com/weareopensource/Vue/commit/4be0db94231cf90f74b3d387537a2f1ec46efe95))
- **global:** delete useless files 🐛 ([4dfede1](https://github.com/weareopensource/Vue/commit/4dfede12f7c71e898211efd24b94bcd69836ab08))
- **global:** fix Readme 🐛 ([a93aa9f](https://github.com/weareopensource/Vue/commit/a93aa9f295a7407f570380181a47785d8c999552))
- **tasks:** fix length test 🐛 ([6a6a3dc](https://github.com/weareopensource/Vue/commit/6a6a3dc3bc665ce8d2ca9add25f337265ec94f6f))
- **tasks:** fix merge 🐛 ([e3eeefa](https://github.com/weareopensource/Vue/commit/e3eeefa1daab64fa3e64f8728449135d6b049688))
- **tasks:** fix missing mapGetters 🐛 ([326f851](https://github.com/weareopensource/Vue/commit/326f8517845ac7474dbbc92ad1c6ee845f85d6e7))
- **tasks:** fix switch from create to edit mode 🐛 ([6ac7000](https://github.com/weareopensource/Vue/commit/6ac70000324605162b86133f7962cbf7b66df500))
- **tasks:** fix update 🐛 ([01da760](https://github.com/weareopensource/Vue/commit/01da7604c32427ea7bdf78d1ac7366065d9db1d4))
- **tasks:** remove old console log 🐛 ([b1aeb58](https://github.com/weareopensource/Vue/commit/b1aeb5880ce14ce1b5b08cea371a67bcb4ec7213))
- **tasks:** remove useless code 🐛 ([a28704b](https://github.com/weareopensource/Vue/commit/a28704bcab3ed12b46b7287eb9d7bed65d60c209))
- **tasks:** warning router 🐛 ([ee6a455](https://github.com/weareopensource/Vue/commit/ee6a4553c9ee7fd85af6077b6449030172393f8b))
- package.json & package-lock.json to reduce vulnerabilities ([a11f1b5](https://github.com/weareopensource/Vue/commit/a11f1b5e4a3d0f08c370e97006cc4e46284e7fcc))
- package.json & package-lock.json to reduce vulnerabilities ([4eecc65](https://github.com/weareopensource/Vue/commit/4eecc65854431f1c6d7e15270924fab7c75f45db))
- package.json, package-lock.json & .snyk to reduce vulnerabilities ([e5b7bf8](https://github.com/weareopensource/Vue/commit/e5b7bf8b4e93404b8ddf3857a1be511a45c11d29))
