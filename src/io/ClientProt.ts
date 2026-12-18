export const enum ClientProt {
    REBUILD_GETMAPS = 150, // index: 4
    NO_TIMEOUT = 108, // index: 6 - NXT naming

    IDLE_TIMER = 70, // index: 30
    EVENT_TRACKING = 81, // index: 34
    EVENT_CAMERA_POSITION = 189, // index: 35

    ANTICHEAT_OPLOGIC1 = 7, // index: 60
    ANTICHEAT_OPLOGIC2 = 88, // index: 61
    ANTICHEAT_OPLOGIC3 = 30, // index: 62
    ANTICHEAT_OPLOGIC4 = 176, // index: 63
    ANTICHEAT_OPLOGIC5 = 220, // index: 64
    ANTICHEAT_OPLOGIC6 = 66, // index: 65
    ANTICHEAT_OPLOGIC7 = 17, // index: 66
    ANTICHEAT_OPLOGIC8 = 2, // index: 67
    ANTICHEAT_OPLOGIC9 = 238, // index: 68

    ANTICHEAT_CYCLELOGIC1 = 233, // index: 70
    ANTICHEAT_CYCLELOGIC2 = 146, // index: 71
    ANTICHEAT_CYCLELOGIC3 = 236, // index: 72
    ANTICHEAT_CYCLELOGIC4 = 219, // index: 73
    ANTICHEAT_CYCLELOGIC5 = 215, // index: 74
    ANTICHEAT_CYCLELOGIC6 = 85, // index: 75

    OPOBJ1 = 140, // index: 80 - NXT naming
    OPOBJ2 = 40, // index: 81 - NXT naming
    OPOBJ3 = 200, // index: 82 - NXT naming
    OPOBJ4 = 178, // index: 83 - NXT naming
    OPOBJ5 = 247, // index: 84 - NXT naming
    OPOBJT = 138, // index: 88 - NXT naming
    OPOBJU = 239, // index: 89 - NXT naming

    OPNPC1 = 194, // index: 100 - NXT naming
    OPNPC2 = 8, // index: 101 - NXT naming
    OPNPC3 = 27, // index: 102 - NXT naming
    OPNPC4 = 113, // index: 103 - NXT naming
    OPNPC5 = 100, // index: 104 - NXT naming
    OPNPCT = 134, // index: 108 - NXT naming
    OPNPCU = 202, // index: 109 - NXT naming

    OPLOC1 = 245, // index: 120 - NXT naming
    OPLOC2 = 172, // index: 121 - NXT naming
    OPLOC3 = 96, // index: 122 - NXT naming
    OPLOC4 = 97, // index: 123 - NXT naming
    OPLOC5 = 116, // index: 124 - NXT naming
    OPLOCT = 9, // index: 128 - NXT naming
    OPLOCU = 75, // index: 129 - NXT naming

    OPPLAYER1 = 164, // index: 140 - NXT naming
    OPPLAYER2 = 53, // index: 141 - NXT naming
    OPPLAYER3 = 185, // index: 142 - NXT naming
    OPPLAYER4 = 206, // index: 143 - NXT naming
    OPPLAYERT = 177, // index: 148 - NXT naming
    OPPLAYERU = 248, // index: 149 - NXT naming

    OPHELD1 = 195, // index: 160 - name based on runescript trigger
    OPHELD2 = 71, // index: 161 - name based on runescript trigger
    OPHELD3 = 133, // index: 162 - name based on runescript trigger
    OPHELD4 = 157, // index: 163 - name based on runescript trigger
    OPHELD5 = 211, // index: 164 - name based on runescript trigger
    OPHELDT = 48, // index: 168 - name based on runescript trigger
    OPHELDU = 130, // index: 169 - name based on runescript trigger

    INV_BUTTON1 = 31, // index: 190 - NXT has "IF_BUTTON1" but for our interface system, this makes more sense
    INV_BUTTON2 = 59, // index: 191 - NXT has "IF_BUTTON2" but for our interface system, this makes more sense
    INV_BUTTON3 = 212, // index: 192 - NXT has "IF_BUTTON3" but for our interface system, this makes more sense
    INV_BUTTON4 = 38, // index: 193 - NXT has "IF_BUTTON4" but for our interface system, this makes more sense
    INV_BUTTON5 = 6, // index: 194 - NXT has "IF_BUTTON5" but for our interface system, this makes more sense

    IF_BUTTON = 155, // index: 200 - NXT naming
    RESUME_PAUSEBUTTON = 235, // index: 201 - NXT naming
    CLOSE_MODAL = 231, // index: 202 - NXT naming
    RESUME_P_COUNTDIALOG = 237, // index: 203 - NXT naming
    TUT_CLICKSIDE = 175, // index: 204

    MOVE_OPCLICK = 93, // index: 242 - comes with OP packets, name based on other MOVE packets
    SEND_SNAPSHOT = 190, // index: 243 - NXT naming
    MOVE_MINIMAPCLICK = 165, // index: 244 - NXT naming
    INV_BUTTOND = 159, // index: 245 - NXT has "IF_BUTTOND" but for our interface system, this makes more sense
    IGNORELIST_DEL = 171, // index: 246 - NXT naming
    IGNORELIST_ADD = 79, // index: 247 - NXT naming
    IDK_SAVEDESIGN = 52, // index: 248 - based on function name
    CHAT_SETMODE = 244, // index: 249 - NXT naming
    MESSAGE_PRIVATE = 148, // index: 250 - NXT naming
    FRIENDLIST_DEL = 11, // index: 251 - NXT naming
    FRIENDLIST_ADD = 118, // index: 252 - NXT naming
    CLIENT_CHEAT = 4, // index: 253 - NXT naming
    MESSAGE_PUBLIC = 158, // index: 254 - NXT naming
    MOVE_GAMECLICK = 181, // index: 255 - NXT naming
};
