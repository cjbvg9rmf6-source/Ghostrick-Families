'use strict';
(() => {
  if(window.FamiliesI18n)return;
  const key='ghostrick.families.language', supported=['ja','en','zh-Hans'];
  const normalize=s=>s==='zh'||s==='zh-CN'?'zh-Hans':supported.includes(s)?s:null;
  let saved=null;
  try{saved=normalize(localStorage.getItem(key))}catch(_){}
  const requested=normalize(new URLSearchParams(location.search).get('lang'));
  const language=requested||saved||'ja';
  const rows=`
大乱闘ゴーストリック・ファミリーズ|Ghostrick Families|鬼计大乱斗
ファミリーズ|Families|鬼计大乱斗
ゲームスタート|Start Game|开始游戏
ゲームを読み込んでいます…|Loading game…|正在加载游戏…
ゲームを読み込めませんでした。再読み込みしてください。|Could not load the game. Please reload.|游戏加载失败，请刷新页面。
このゲームを遊ぶにはJavaScriptを有効にしてください。|Enable JavaScript to play.|请启用 JavaScript 后再游玩。
タップ・クリック、またはコントローラーの A / START|Tap, click, or press A / START on your controller.|点击屏幕，或按手柄的 A / START 键。
横画面にする|Use landscape|切换至横屏
横向きにしてあそんでください|Turn your device sideways to play.|请横屏游玩。
変わらないときは、端末の画面回転ロックをオフにして横向きにしてください|If the screen does not rotate, turn off rotation lock and try again.|如无法旋转，请关闭设备的方向锁定后重试。
全画面を終了|Exit fullscreen|退出全屏
全画面にする|Enter fullscreen|进入全屏
全画面の使い方|Fullscreen help|全屏帮助
ツールバーを隠して遊ぶ|Play without the toolbar|隐藏工具栏后游玩
次から自動で隠す：|Hide it automatically next time:|下次自动隐藏：
Safariの「共有」→「ホーム画面に追加」→「ウェブアプリとして開く」をオン（表示される場合）→「追加」。次から追加したアイコンで開いてください。|In Safari, choose Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add and use the new icon next time.|在 Safari 中选择“共享”→“添加到主屏幕”。如有“作为网页 App 打开”选项，请开启后点“添加”。下次从新图标打开。
今のタブだけ：|For this tab only:|仅在当前标签页：
Safariのページメニューで「ツールバーを非表示」を選びます。|Choose Hide Toolbar from the Safari page menu.|在 Safari 的页面菜单中选择“隐藏工具栏”。
このブラウザではゲームから全画面にできません。ブラウザのメニューに「全画面」や「ホーム画面に追加」があれば利用してください。|This browser does not allow the game to enter fullscreen. Try Fullscreen or Add to Home Screen in the browser menu.|此浏览器不允许游戏直接进入全屏。请尝试在浏览器菜单中选择“全屏”或“添加到主屏幕”。
ファイター|Fighter|斗士
ステージ選択|Choose Stage|选择场地
ステージ|Stage|场地
観戦(1Pオート)|Watch (Auto P1)|观战（1P 自动）
対戦人数|Players|人数
もどる|Back|返回
戻る|Back|返回
オンライン対戦|Online Battle|在线对战
操作説明（全体図）|Control overview|操作总览
操作説明|Controls|操作说明
対戦開始（ホスト）|Start Match (Host)|开始对战（房主）
対戦開始！|Start Match!|开始对战！
コントローラー|Controller|手柄
スマホの画面|Touchscreen|触屏
キーボード|Keyboard|键盘
横画面で遊びます。ボタンはコントローラーと同じ並びです。|Play in landscape. The buttons are arranged like a controller.|请横屏游玩，按键按手柄布局排列。
吹っ飛ばし（長押しで溜め）|Smash (hold)|重击（长按蓄力）
サブ攻撃2（上昇技）|Special 2 (recovery)|必杀技2（向上复归）
サブ攻撃2|Special 2|必杀技2
サブ攻撃|Special|必杀技
サブ2|Special 2|必杀技2
サブ|Special|必杀技
吹っ飛ばし|Smash|重击
吹飛|Smash|重击
ガード|Guard|防御
ダッシュ|Dash|冲刺
攻撃|Attack|攻击
ジャンプ|Jump|跳跃
つかみ|Grab|抓取
挑発|Taunt|挑衅
十字キー：移動|D-pad: Move|方向键：移动
右スティック押し込み：挑発|Press right stick: Taunt|按下右摇杆：挑衅
選択画面では A で決定、B で戻る。2台目以降のコントローラーは P2〜 の人間操作になります。|A confirms and B goes back in menus. Extra controllers let P2 and up join as human players.|菜单中 A 键确认，B 键返回。第二个及后续手柄可让玩家从 P2 开始加入。
（操作ボタンとは重なりません）|(Controls stay outside)|（操作按钮不会挡住画面）
ゲーム画面|Game View|游戏画面
やめる|Quit|退出
横画面|Landscape|横屏
スティック：移動|Stick: Move|摇杆：移动
左手：ガード・ダッシュ|Left hand: Guard / Dash|左手：防御／冲刺
右手：ひし形＋肩ボタン|Right hand: Main buttons|右手：主按键及肩键
スティック|Stick|摇杆
移動|Move|移动
すり抜け上昇|Phase Rise|穿透上升
すり抜け|Drop through|穿过平台
コツ|Tips|技巧
方向キー＋攻撃で技が変わる／空中でも攻撃できる／ガード中に←→か↓で回避、空中でガードは空中回避／崖は近づくと自動でつかまる／|Use a direction with Attack for different moves. Attack in midair too. Guard + ← → or ↓ to dodge; Guard in midair to air-dodge. Ledges are grabbed automatically. / |方向键配合攻击可使出不同招式，也可在空中攻击。防御时按左右或下可闪避，在空中按防御可空中闪避。靠近边缘时会自动抓住。／
が高いほど吹っ飛びやすい／場外・落下でライフ-1、3回で脱落|: Higher damage means stronger knockback. Going out costs one stock; lose three and you are out.|越高，越容易被击飞。出界或坠落会损失1条命，失去3条命即淘汰。
閉じる|Close|关闭
ニックネームを入れて、ルームを作るか、コードで参加してください|Enter a nickname, then create or join a room.|输入昵称，然后创建或加入房间。
ニックネーム|Nickname|昵称
ルームを作る|Create Room|创建房间
ルームコードを友達に伝えて参加してもらいます。ホストが4人まで集め、足りない分はCPUが入ります。|Share your room code. Up to four people can join; CPU fighters fill empty slots.|分享房间码，最多可让四位玩家加入；空位由电脑补齐。
ルームコードを入れてください|Enter a room code.|请输入房间码。
ルームコード|Room code|房间码
参加|Join|加入
もう一度|Rematch|再来一局
選択へ|Back to Select|返回选择
魔女|Witch|魔女
雪女|Yuki-onna|雪女
アルカード|Alucard|阿尔卡德
キョンシー|Jiangshi|跳尸
シュタイン|Stein|科学怪人
ランタン|Lantern|南瓜灯
スペクター|Specter|幽灵
グール|Ghoul|食尸鬼
月夜の洋館|Moonlit Manor|月夜洋馆
高さをずらした足場が、重ならずに上下する|Staggered platforms rise and fall without overlapping.|错层平台上下移动，互不重叠。
黄昏の墓地|Twilight Graveyard|黄昏墓地
上も下も、2つずつ薄れて消える。足場は必ず残る|Upper and lower platforms fade away in pairs, leaving safe footing.|上下平台两两淡出，但始终有立足点。
雲上の遊園地|Cloudtop Carnival|云端游乐园
動き続ける足場で戦え！|Fight on platforms that never stop!|在不停移动的立足点上战斗！
スターショット|Star Shot|星光射击
ブルームダッシュ|Broom Dash|扫帚冲刺
メガスター|Mega Star|巨星
フリーズシャード|Freeze Shard|冰冻碎片
スノウワープ|Snow Warp|雪遁
ブリザードリング|Blizzard Ring|暴雪之环
クレセントバット|Crescent Bat|新月蝙蝠
バットフライト|Bat Flight|蝙蝠飞行
ブラッドドレイン|Blood Drain|吸血
金縛りの札|Binding Talisman|束缚符
ハイホップ|High Hop|高跳
キョンシーパンチ|Jiangshi Punch|僵尸拳
ロケットパンチ|Rocket Punch|火箭拳
アーマーアッパー|Armored Uppercut|装甲上勾拳
グランドスラム|Grand Slam|大满贯重击
ホーミングフレイム|Homing Flame|追踪火焰
ふわふわ浮遊|Gentle Float|轻飘悬浮
呪いの火柱|Cursed Pillar|诅咒火柱
スプリットボール|Split Orb|分裂球
ゴーストラッシュ|Ghost Rush|幽灵突袭
ベロ伸ばし|Tongue Lash|长舌鞭击
大ジャンプ|Great Leap|超级跳跃
クローラッシュ|Claw Rush|利爪突袭
バランス｜空中でジャンプ連打→箒ホバー|Balanced · Tap Jump repeatedly in midair to hover.|均衡型 · 在空中连按跳跃可骑扫帚悬停。
スピード｜当てると相手が滑る|Speed · Hits make opponents slide.|速度型 · 命中会使对手打滑。
リーチ｜当てると少し回復|Reach · Hits heal you slightly.|长距离型 · 命中可少量恢复。
トリッキー｜上昇中の空中攻撃が強い|Tricky · Air attacks are stronger while rising.|奇袭型 · 上升时的空中攻击更强。
パワー｜スマッシュ溜め中アーマー|Power · Armor while charging a smash.|力量型 · 重击蓄力时有霸体。
空中戦｜空中攻撃が速く強い|Aerial · Fast, strong air attacks.|空战型 · 空中攻击又快又强。
手数｜ゆっくり落ち空中ダッシュ長め|Agile · Falls slowly and air-dashes farther.|灵活型 · 下落较慢，空中冲刺更远。
突進｜地上弱攻撃が速く、舌と大ジャンプで翻弄|Rushdown · Fast jabs, long tongue, and big leaps.|突击型 · 地面轻击快，擅用长舌和大跳扰乱对手。
試合ごとにランダム（ほかと重ならない）|Random each match (no duplicates).|每局随机，不与其他角色重复。
開始時にステージがランダムで決まります|A stage is picked at the start.|开始时随机选择场地。
開始時にランダムで決まります|Picked at the start.|开始时随机选择。
ランダム|Random|随机
ギミック：|Stage hazard: |场地机制：
空中でもう1回（2段ジャンプ）|Jump once more in midair.|可在空中再跳一次。
＋方向で技が変化・空中攻撃あり|Direction changes the move; works in midair.|方向键改变招式，空中也能攻击。
（上昇技）| (recovery)|（向上复归）
長押しで溜め| Hold to charge.|长按蓄力。
中に←→/↓で回避|Use ← → or ↓ to dodge.|防御时按 ← → 或 ↓ 闪避。
メニュー（オンライン中はゲームは止まりません）|Menu (online match continues)|菜单（在线对战不会暂停）
ポーズ中|Paused|已暂停
再開|Resume|继续
1Pを手動に戻す|Switch P1 to Manual|1P 切回手动
1Pをオートにする|Switch P1 to Auto|1P 切换自动
効果音|SFX|音效
の勝利|wins!|获胜！
脱落|OUT|淘汰
ヒートアップ！|HEAT UP!|升温！
オンライン機能を読み込めません。ネットワーク接続を確認してください|Online play is unavailable. Check your connection.|无法使用在线对战，请检查网络连接。
接続中…|Connecting…|正在连接…
接続エラー：|Connection error: |连接错误：
接続エラー|Connection error|连接错误
中継サーバーの起動を待っています…（初回は約1分）|Waking the relay… The first connection can take about a minute.|正在唤醒中继服务器… 首次连接约需一分钟。
ルームを作りました。このコードを友達に伝えてください：|Room created. Share this code: |房间已创建。请分享房间码：
参加しました。コード：|Joined room. Code: |已加入房间。房间码：
参加できませんでした：|Could not join: |无法加入：
（ホスト）| (Host)|（房主）
（あなた）| (You)|（你）
（満員）| (Full)|（已满）
このコードは使用中です。もう一度作ってください|This code is taken. Please create a new room.|此房间码已被使用，请重新创建房间。
ルームが見つかりません（コードを確認してください）|Room not found. Check the code.|找不到房间，请检查房间码。
接続がタイムアウトしました|Connection timed out.|连接超时。
通信サーバーに接続できません|Could not connect to the server.|无法连接服务器。
ホストが切断しました|The host disconnected.|房主已断开连接。
中継用のルームコードを確認してください|Check the relay room code.|请检查中继房间码。
このルームは満員です|This room is full.|房间已满。
このルームは対戦中です|A match is already in progress.|房间内的对战已开始。
中継サーバーが混み合っています。少し待ってからお試しください|The relay is busy. Try again in a moment.|中继服务器繁忙，请稍后重试。
ルームが有効期限を過ぎました|The room expired.|房间已过期。
無効な中継サーバー設定|Invalid relay configuration.|中继服务器配置无效。
中継サーバーの起動を待ちましたが、接続できませんでした|The relay did not start. Please try again.|未能唤醒中继服务器，请重试。
中継サーバーに接続できませんでした|Could not connect to the relay.|无法连接中继服务器。
中継サーバーがルーム参加を拒否しました|The relay rejected the join request.|中继服务器拒绝加入请求。
ルームが終了しました|The room closed.|房间已关闭。
中継サーバーとの接続が切れました|Disconnected from the relay.|与中继服务器的连接已断开。
次の対戦から使用可能|Playable from the next match|下一局起可以使用
つづける|Continue|继续
参戦！|Joins the Battle!|参战！
墓場より這い出す、飢えた怪物|A hungry monster from the graveyard|从墓地爬出的饥饿怪物
画面「|Touch: |触屏「
RANDOM STAGE|RANDOM STAGE|随机场地
FAMILIES · NEW FIGHTER|FAMILIES · NEW FIGHTER|鬼计大乱斗 · 新斗士
YOU WIN!|YOU WIN!|你赢了！
DRAW|DRAW|平局
FINISH!|FINISH!|结束！
GO!|GO!|开始！
SHIELD BREAK|SHIELD BREAK|防御破裂
`;
  const tables={en:Object.create(null),'zh-Hans':Object.create(null)};
  for(const row of rows.trim().split('\n')){
    const [ja,en,zh]=row.split('|');
    tables.en[ja]=en;tables['zh-Hans'][ja]=zh;
  }
  const dict=tables[language];
  const re=Object.fromEntries(Object.entries(tables).map(([lang,table])=>[lang,new RegExp(Object.keys(table).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?${}()|[\]\\]/g,'\\$&')).join('|'),'g')]));
  const text=s=>dict&&typeof s==='string'?s.replace(re[language],k=>dict[k]):s;
  // Source translation is deliberately limited to display text, never the wire values.
  const html=src=>{
    if(!dict)return src;
    const heat='ヒートアップ！', shield='SHIELD BREAK';
    // Embedded media are opaque: dictionary words can occur inside Base64.
    return src.split(/(data:[^\s\"'<>;]+;base64,[A-Za-z0-9+/=]+)/g).map((part,i)=>i%2?part:part.replace('<html lang="ja">','<html lang="'+language+'">')
     .replace(/ヒートアップ！|SHIELD BREAK/g,k=>k===heat?'__FAMILY_WIRE_HEAT__':'__FAMILY_WIRE_SHIELD__')
     .replace(re[language],k=>dict[k])
     .replaceAll('>上<',language==='en'?'>Up<':'>上<')
     .replaceAll('>下<',language==='en'?'>Down<':'>下<')
     .replaceAll('>ONLINE<',language==='zh-Hans'?'>在线对战<':'>ONLINE<')
     .replaceAll('>RANDOM<',language==='zh-Hans'?'>随机<':'>RANDOM<')
     .replaceAll('__FAMILY_WIRE_HEAT__',heat).replaceAll('__FAMILY_WIRE_SHIELD__',shield)).join('');
  };
  const selector=()=>{
    const l=document.createElement('label');l.className='family-lang';
    const span=document.createElement('span');span.textContent='🌐';
    const s=document.createElement('select');s.id='family-language';
    s.setAttribute('aria-label',language==='zh-Hans'?'语言':language==='en'?'Language':'言語');
    for(const [code,name] of [['ja','日本語'],['en','English'],['zh-Hans','简体中文']]){
      const o=document.createElement('option');o.value=code;o.textContent=name;s.append(o);
    }
    s.value=language;
    s.addEventListener('change',()=>{
      try{localStorage.setItem(key,s.value)}catch(_){}
      const next=new URL(location.href);next.searchParams.set('lang',s.value);location.assign(next);
    });
    l.append(span,s);return l;
  };
  const mount=()=>{
    document.documentElement.lang=language;
    const start=document.getElementById('title-start'), sel=document.getElementById('sel');
    if(document.getElementById('family-language')||(!start&&!sel))return;
    const css=document.createElement('style');
    css.textContent='.family-lang{display:inline-flex;gap:.35em;align-items:center;font:600 13px system-ui;color:#e8d9ef;margin:3px 0}.family-lang select{max-width:100%;color:#fff3fc;background:#2c1f46;border:1px solid #9c78bc;border-radius:8px;padding:5px 8px;min-height:32px}html:not([lang=ja]) #pad button{font-size:clamp(9px,2.4vw,13px)}html[lang=en] #hbox .dg text{font-stretch:condensed}html:not([lang=ja]) .rt{overflow-wrap:anywhere}';
    document.head.append(css);
    if(start){
      start.before(selector());
      start.textContent=text(start.textContent);
      const status=document.getElementById('status');if(status)status.textContent=text(status.textContent);
      const logo=document.querySelector('.title-logo');if(logo){logo.alt=text(logo.alt);if(language!=='ja'){const title=document.createElement('span');title.style.display='block';title.textContent=logo.alt;logo.after(title);}}
      document.title=text(document.title);
    }else{const where=sel.querySelector('.stp');if(where)where.after(selector());}
  };
  window.FamiliesI18n={language,text,html,mount};
})();
