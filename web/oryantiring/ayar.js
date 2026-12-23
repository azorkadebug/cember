const yerel = ['localhost','127.0.0.1'].includes(globalThis.location?.hostname)
export const FIREBASE = {
  apiKey: 'AIzaSyCqFz90e4cZwvXelY3boHHfLjGjo6plccc',
  authDomain: yerel ? '127.0.0.1:9099' : 'cember-oryantiring.firebaseapp.com',
  projectId: yerel ? 'demo-oryantiring' : 'cember-oryantiring'
}
const sunucu = yerel ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'
export const FIRESTORE_KOK = sunucu + '/v1/projects/' + FIREBASE.projectId + '/databases/(default)/documents'
export const YONETICI = yerel ? 'ogretmen1' : 'W6aLqx2wBxXLcSetevzdzE2pAQx1'
