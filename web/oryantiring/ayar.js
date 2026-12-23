const yerel = ['localhost','127.0.0.1'].includes(globalThis.location?.hostname)
export const FIREBASE = {
  apiKey: 'YER_TUTUCU',
  authDomain: yerel ? '127.0.0.1:9099' : 'YER_TUTUCU',
  projectId: yerel ? 'demo-oryantiring' : 'YER_TUTUCU'
}
const sunucu = yerel ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'
export const FIRESTORE_KOK = sunucu + '/v1/projects/' + FIREBASE.projectId + '/databases/(default)/documents'
