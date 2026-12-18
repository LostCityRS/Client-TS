export const enum MiniMenuAction {
    _PRIORITY = 2000,

    TGT_LOC = 55, // cast spell on
    OP_LOC1 = 285,
    OP_LOC2 = 504,
    OP_LOC3 = 364,
    OP_LOC4 = 581,
    OP_LOC5 = 1501,
    USEHELD_ONLOC = 450, // use item on

    TGT_NPC = 265, // cast spell on
    OP_NPC1 = 728,
    OP_NPC2 = 542,
    OP_NPC3 = 6,
    OP_NPC4 = 963,
    OP_NPC5 = 245,
    USEHELD_ONNPC = 900, // use item on

    TGT_OBJ = 965, // cast spell on
    OP_OBJ1 = 224,
    OP_OBJ2 = 993,
    OP_OBJ3 = 99,
    OP_OBJ4 = 746,
    OP_OBJ5 = 877,
    USEHELD_ONOBJ = 217, // use item on

    TGT_PLAYER = 651, // cast spell on
    OP_PLAYER1 = 1101,
    ACCEPT_DUELREQ = 363, // opplayer1
    OP_PLAYER2 = 151,
    OP_PLAYER3 = 1544,
    OP_PLAYER4 = 1373,
    ACCEPT_TRADEREQ = 903, // opplayer4
    USEHELD_ONPLAYER = 367, // use item on

    TGT_HELD = 391, // cast spell on
    OP_HELD1 = 405,
    OP_HELD2 = 38,
    OP_HELD3 = 422,
    OP_HELD4 = 478,
    OP_HELD5 = 347,
    USEHELD_ONHELD = 881, // use item on

    INV_BUTTON1 = 602,
    INV_BUTTON2 = 596,
    INV_BUTTON3 = 22,
    INV_BUTTON4 = 892,
    INV_BUTTON5 = 415,

    WALK = 660,

    IF_BUTTON = 951,
    TGT_BUTTON = 930, // select target for spell
    CLOSE_BUTTON = 947,
    TOGGLE_BUTTON = 465,
    SELECT_BUTTON = 960,
    PAUSE_BUTTON = 44,

    USEHELD_START = 188, // select target for item

    OP_LOC6 = 1175, // examine
    OP_NPC6 = 1607, // examine
    OP_OBJ6 = 1102, // examine
    OP_HELD6 = 1773, // examine

    CANCEL = 1252,

    ABUSE_REPORT = 34,

    FRIENDLIST_ADD = 406,
    IGNORELIST_ADD = 436,
    FRIENDLIST_DEL = 557,
    IGNORELIST_DEL = 556,

    MESSAGE_PRIVATE = 679,
}
