import SwiftUI
import WidgetKit

@main
struct CemberAdaBundle: WidgetBundle {
  var body: some Widget {
    if #available(iOS 16.2, *) {
      CemberMacEtkinligi()
    }
  }
}
