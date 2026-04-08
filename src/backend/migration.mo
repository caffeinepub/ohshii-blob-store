module {
  // Old actor had adminPrincipal as a stable var via mixin inclusion.
  // Explicitly consume it to satisfy M0169; discard its value since admins are now hardcoded.
  type OldActor = {
    var adminPrincipal : Principal;
  };

  type NewActor = {};

  // Drop adminPrincipal intentionally — it is now hardcoded in the mixin.
  public func run(old : OldActor) : NewActor {
    ignore old.adminPrincipal;
    {};
  };
};
