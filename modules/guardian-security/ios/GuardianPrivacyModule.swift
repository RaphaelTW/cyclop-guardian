import ExpoModulesCore
import UIKit

// Uses only public UIKit lifecycle/capture notifications and opaque UIView covers.
// iOS screenshots cannot be reliably prevented with public APIs.
public class GuardianPrivacyModule: Module {
  private var observers: [NSObjectProtocol] = []
  private var covers: [UIView] = []
  private var captureProtection = true
  private var inactive = true

  private func refresh() {
    covers.forEach { $0.removeFromSuperview() }
    covers.removeAll()
    for scene in UIApplication.shared.connectedScenes {
      guard let scene = scene as? UIWindowScene else { continue }
      let hidden = inactive || scene.activationState != .foregroundActive ||
        (captureProtection && scene.screen.isCaptured)
      guard hidden else { continue }
      for window in scene.windows where !window.isHidden {
        let cover = UIView(frame: window.bounds)
        cover.backgroundColor = .black
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        cover.isUserInteractionEnabled = true
        cover.isAccessibilityElement = true
        cover.accessibilityLabel = "Ciclope Guardian"
        cover.accessibilityViewIsModal = true
        window.addSubview(cover)
        covers.append(cover)
      }
    }
  }

  private func protect(_ enabled: Bool) {
    captureProtection = enabled
    inactive = UIApplication.shared.applicationState != .active
    if observers.isEmpty {
      let center = NotificationCenter.default
      observers.append(center.addObserver(forName: UIApplication.willResignActiveNotification,
        object: nil, queue: .main) { [weak self] _ in
          self?.inactive = true
          self?.refresh()
        })
      observers.append(center.addObserver(forName: UIApplication.didBecomeActiveNotification,
        object: nil, queue: .main) { [weak self] _ in
          self?.inactive = false
          self?.refresh()
        })
      for name in [UIApplication.didEnterBackgroundNotification, UIScreen.capturedDidChangeNotification,
                   UIScene.willDeactivateNotification, UIScene.didActivateNotification] {
        observers.append(center.addObserver(forName: name, object: nil, queue: .main) { [weak self] _ in
          self?.refresh()
        })
      }
    }
    refresh()
  }

  public func definition() -> ModuleDefinition {
    Name("GuardianPrivacy")
    AsyncFunction("protect") { (enabled: Bool) in
      self.protect(enabled)
    }.runOnQueue(.main)
    OnDestroy {
      DispatchQueue.main.async {
        self.observers.forEach { NotificationCenter.default.removeObserver($0) }
        self.observers.removeAll()
        self.covers.forEach { $0.removeFromSuperview() }
        self.covers.removeAll()
      }
    }
  }
}
