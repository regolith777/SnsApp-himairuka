/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */
var isPush = false;
var backUrl = "";
var detailParam = {};
var app = {
    // Application Constructor
    initialize: function() {
        this.bindEvents();
    },
    // Bind Event Listeners
    //
    // Bind any events that are required on startup. Common events are:
    // 'load', 'deviceready', 'offline', and 'online'.
    bindEvents: function() {
        document.addEventListener('deviceready', this.onDeviceReady, false);
    },
    // deviceready Event Handler
    //
    // The scope of 'this' is the event. In order to call the 'receivedEvent'
    // function, we must explicitly call 'app.receivedEvent(...);'
    onDeviceReady: function() {
        app.receivedEvent('deviceready');
        window.open = InAppBrowserOpen;
        function InAppBrowserOpen(url, target, options) {
            options +='footer=yes';
            cordova.InAppBrowser.open(url, target, options);
        }
    checkCodePush();
         //Register handlers
    FirebasePlugin.onMessageReceived(function(message) {
        try{
            console.log("onMessageReceived");
            console.dir(message);
            if(message.messageType === "notification"){
                handleNotificationMessage(message);
            }else{
                handleDataMessage(message);
            }
        }catch(e){
            logError("Exception in onMessageReceived callback: "+e.message);
        }

    }, function(error) {
        logError("Failed receiving FirebasePlugin message", error);
    });
      FirebasePlugin.onTokenRefresh(function(token){
        log("Token refreshed: " + token)
    }, function(error) {
        logError("Failed to refresh token", error);
    });

    FirebasePlugin.registerAuthStateChangeListener(function(userSignedIn){
        log("Auth state changed: User signed " + (userSignedIn ? "in" : "out"));
    });

    FirebasePlugin.registerAuthIdTokenChangeListener(function(result){
        if(result){
            log("Auth ID token changed to: " + result.idToken + "; providerId: " + result.providerId);
        }else{
            log("Auth ID token not present");
        }
    });
        //codePush.sync();
    },
    // Update DOM on a Received Event
    receivedEvent: function(id) {
       
		document.addEventListener("resume", this.onResume, false);
	
	
    
    if (typeof (store) !== 'undefined') {
            var ntoken = localStorage.getItem('saveToken');
            initializeStore();
            initFCM();
            //if(!ntoken){
            setPermission();
            //} 
            //initadjust();
            FirebasePlugin.setAnalyticsCollectionEnabled(true);
            setTimeout(()=>
            //FirebasePlugin.setScreenName("init", function(){}),1000);
           FirebasePlugin.logEvent("sign_up", {
            sign_up_step: "init" 
           }),1000);
            


    }
               

    },
   onResume: function()  {
    // Handle the resume event
    //location.reload(true);
    //navigator.notification.alert("resume",function(){},"title");
   }
};

app.initialize();
function setPermission(){
    if(device.platform=='Android')// && parseInt(device.version.substr(0,1)) >= 6)
    {
       
        checkNotificationPermission(false);
       
    }
}
var handleNotificationMessage = function(message){

    var title;
    if(message.title){
        title = message.title;
    }else if(message.notification && message.notification.title){
        title = message.notification.title;
    }else if(message.aps && message.aps.alert && message.aps.alert.title){
        title = message.aps.alert.title;
    }

    var body;
    if(message.body){
        body = message.body;
    }else if(message.notification && message.notification.body){
        body = message.notification.body;
          }else if(message.aps && message.aps.alert && message.aps.alert.body){
        body = message.aps.alert.body;
    }

    var msg = "";//Notification message received";
    //if(message.tap){
    //    msg += " (tapped in " + message.tap + ")";
    //}
    if(title){
        msg += title;
    }
    if(body){
        msg += ' '+body;
    }
    
    if(msg){
        window.plugins.toast.show(msg, 'long', 'center', function(a){console.log('toast success: ' + a)}, function(b){alert('toast error: ' + b)});
    }
    msg  += ": "+ JSON.stringify(message);
    log(msg);
};
var handleDataMessage = function(message){
    log("Data message received: " + JSON.stringify(message));
};

var  logError = function(message, error, showAlert){
    console.log(error+": "+message);
}
var log = function(message, showAlert){
console.log(message);

}

// Notifications
var checkNotificationPermission = function(requested){
    FirebasePlugin.hasPermission(function(hasPermission){
        if(hasPermission){
            log("Remote notifications permission granted");
            // Granted
            getToken(false);
        }else if(!requested){
            // Request permission
            log("Requesting remote notifications permission");
            FirebasePlugin.grantPermission(checkNotificationPermission.bind(this, true));
        }else{
            // Denied
            logError("Notifications won't be shown as permission is denied");
        }
    });
};
var getToken = function(showAlert){
    FirebasePlugin.getToken(function(token){
        log("Got FCM token: " + token, showAlert)
         localStorage.setItem('saveToken', token);  
    }, function(error) {
        logError("Failed to get FCM token", error, true);
    });
};
//CodePush確認
function checkCodePush(){
       codePush.checkForUpdate((update)=>{    
        if (update) {
      console.log('新しいアップデートがあります！');
      // ここでアップデートを適用するロジックを記述できます (例: codePush.restartApplication())
    } else {
       codePush.notifyApplicationReady();
      console.log('アップデートはありません。');
    }
    }
        , 
        (e)=>{
        console.log(e)
    },
    CodePushDeployKey
   );
}
function codePushUpdate(){
   var updateDialogOptions = {
    updateTitle: "アップデートがあります",
    optionalUpdateMessage: "アップデートが利用可能です。インストールしますか？",
    optionalIgnoreButtonLabel: "いいえ",
    optionalInstallButtonLabel: "はい",
};
    var onError = function (error) {
    console.log("An error occurred. " + error);
};

var onDownloadProgress = function (downloadProgress) {
  const percentage = Math.round((progress.receivedBytes / progress.totalBytes) * 100);
  console.log(`ダウンロード中: ${percentage}%`);
  //  if (downloadProgress) {
  //      console.log("Downloading " + downloadProgress.receivedBytes + " of " + downloadProgress)
  //  }
};
var onStatusChange = (status) => {
  if(status === SyncStatus.INSTALLING_UPDATE){
    console.log("installed")
  }
  if (status === SyncStatus.UPDATE_INSTALLED) {
      console.log("Update installed, notifying CodePush");
      codePush.restartApplication();
      /*
      codePush.notifyApplicationReady();
      setTimeout(()=>{
       codePush.getCurrentPackage((pkg) => {
 if (pkg && pkg.localPath) {
    console.log(JSON.stringify(pkg));
    //const localPath = this.webview.convertFileSrc(pkg.localPath);
    //(window as any).Ionic.WebView.setServerBasePath(localPath);
    //localStorage.setItem('serverBasePath', localPath);
 }

      },1000);
      
    },null);*/
    }
    switch (status) {
        case SyncStatus.CHECKING_FOR_UPDATE:
            console.log("Checking for update")
            break;
        case SyncStatus.AWAITING_USER_ACTION:
             console.log("AWAITING");// notification
            break;
        case SyncStatus.DOWNLOADING_PACKAGE:
             console.log("downloading");// notification
            break;
        case SyncStatus.INSTALLING_UPDATE:
             console.log("installing");// notification
            break;
    }
}
  codePush.sync(
    onStatusChange
  ,
  {
    installMode: InstallMode.IMMEDIATE,
    //installMode: InstallMode.ON_NEXT_RESUME,
    updateDialog:  updateDialogOptions
  },
  onDownloadProgress,
  onError
);    
}
//	  パーミッションを許可しているかをチェック
//var permissions = cordova.plugins.permissions;
// カメラの場合
function checkPermission(){
    //alert("permissions:"+permissions);
    //alert("plist:"+plist);
    var permissions = cordova.plugins.permissions;
    var plist = [
        permissions.CAMERA,
        permissions.READ_EXTERNAL_STORAGE,
        permissions.POST_NOTIFICATIONS
    ];
    //alert('version: ' + device.version);
    
    
    permissions.hasPermission(
            plist,
            function(status){
                //successCallback
                if(status.hasPermission)
                {
                    //許可済み
                    ;
                }
                else
                {
                    //許可されていない。
                    requestPermission();
                }
            },
            function(status){
                //errorCallback
                coalert("許可チェックエラー");
            }
        );

    
    //パーミッションの許可リクエストを送る方法
    //確認ダイアログが表示され, 許可すれば true, 拒否すれば false が status.hasPermission として返ってきます.
    // カメラの場合
    function requestPermission(){
        permissions.requestPermissions(
            plist,
            //成功
            function(status) {
                if( status.hasPermission )
                {
                    //alert("許可した");
                }
                else
                {
                    //許可されなかった。
                    alert("全ての利用を許可してください");
                }
            },
            //失敗
            function(status) {
                //alert("利用許可エラー");
            }
        );
    }
    

}
function initFCM(){    
    console.log("Device Ready"); 
    if(device.platform=='iOS'){
    FirebasePlugin.onApnsTokenReceived(function(token){
        log("APNS token received: " + token)
        localStorage.setItem('saveToken', token);  
    }, function(error) {
        logError("Failed to receive APNS token", error);
    });
    }
    FirebasePlugin.registerInstallationIdChangeListener(function(installationId){
        log("Installation ID changed - new ID: " + installationId);
    });

    FirebasePlugin.registerApplicationDidBecomeActiveListener(function(){
        log("Application did become active");
    });

    FirebasePlugin.registerApplicationDidEnterBackgroundListener(function(){
        log("Application did enter background");
    });

   
 
}

function initializeStore() {
     window.nstore = window.CdvPurchase.store; 
     // Let's set a pretty high verbosity level, so that we see a lot of stuff
     // in the console (reassuring us that something is happening).
     nstore.verbosity = nstore.INFO;
 
     // We register a dummy product. It's ok, it shouldn't
     // prevent the store "ready" event from firing.
     nstore.register({
         id:    "app01_480_item",
         alias: "480 coins",
         type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
     });
     nstore.register({
         id:    'app01_960_item', // id without package name!
         alias: '960 coins',
         type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
     });
    nstore.register({
        id: 'app01_3000_item', // id without package name!
        alias: '3000 coins',
        type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
    });
    nstore.register({
        id: 'app01_5000_item', // id without package name!
        alias: '5000 coins',
        type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
    });
    nstore.register({
        id: 'app01_9800_item', // id without package name!
        alias: '9800 coins',
        type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
    });
    nstore.register({
        id: 'app01_19800_item', // id without package name!
        alias: '19800 coins',
        type:  CdvPurchase.ProductType.CONSUMABLE,
         platform: CdvPurchase.Platform.GOOGLE_PLAY
    });
     // When every goes as expected, it's time to celebrate!
     // The "ready" event should be welcomed with music and fireworks,
     // go ask your boss about it! (just in case)
     nstore.ready(function() {
      //   alert("\\o/ STORE READY \\o/");
     });
  // Log all errors
    nstore.error(function(error) {
      alert('ERROR ' + error.code + ': ' + error.message);
    });
    /*
    store.refresh();
    */
    nstore.initialize([
    CdvPurchase.Platform.GOOGLE_PLAY]);
    // store.update();
    
 }
 function initadjust(){
    //var adjustConfig = new AdjustConfig("hslquxyzuo00", AdjustConfig.EnvironmentSandbox);
     var adjustConfig = new AdjustConfig("51n5d24kof7k", AdjustConfig.EnvironmentProduction);
     adjustConfig.setConversionValueUpdatedCallbackListener(function(conversionValue) {
         console.log("Conversion value updated callback recveived");
         console.log("Conversion value: " + conversionValue);
       });
     Adjust.create(adjustConfig);
     var adjustEvent = new AdjustEvent(SendTbl["init"]);//"2phlm3");
     Adjust.trackEvent(adjustEvent);
}

